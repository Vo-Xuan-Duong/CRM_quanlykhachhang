package com.example.Backend.services;

import com.example.Backend.dtos.warranty.WarrantyCreateDTO;
import com.example.Backend.dtos.warranty.WarrantyResponseDTO;
import com.example.Backend.exceptions.UserException;
import com.example.Backend.models.*;
import com.example.Backend.repositorys.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class WarrantyService {

    private final WarrantyRepository warrantyRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String WARRANTY_CACHE_PREFIX = "warranty:";
    private static final long CACHE_TTL = 2; // 2 hours

    public WarrantyResponseDTO createWarranty(WarrantyCreateDTO createDTO, Long issuedById) {
        log.info("Creating warranty for product ID: {} and customer ID: {}",
                createDTO.getProductId(), createDTO.getCustomerId());

        // Validate product exists
        Product product = productRepository.findById(createDTO.getProductId())
                .orElseThrow(() -> new UserException("Product not found with ID: " + createDTO.getProductId()));

        // Validate customer exists
        Customer customer = customerRepository.findById(createDTO.getCustomerId())
                .orElseThrow(() -> new UserException("Customer not found with ID: " + createDTO.getCustomerId()));

        // Validate order if provided
        Order order = null;
        if (createDTO.getOrderId() != null) {
            order = orderRepository.findById(createDTO.getOrderId())
                    .orElseThrow(() -> new UserException("Order not found with ID: " + createDTO.getOrderId()));
        }

        // Validate issued by user
        User issuedBy = userRepository.findById(issuedById)
                .orElseThrow(() -> new UserException("User not found with ID: " + issuedById));

        // Calculate warranty end date
        LocalDate warrantyEndDate = createDTO.getWarrantyStartDate()
                .plusMonths(createDTO.getWarrantyPeriodMonths());

        // Generate warranty number
        String warrantyNumber = generateWarrantyNumber();

        Warranty warranty = Warranty.builder()
                .warrantyNumber(warrantyNumber)
                .product(product)
                .customer(customer)
                .order(order)
                .purchaseDate(createDTO.getPurchaseDate())
                .warrantyStartDate(createDTO.getWarrantyStartDate())
                .warrantyEndDate(warrantyEndDate)
                .warrantyPeriodMonths(createDTO.getWarrantyPeriodMonths())
                .type(createDTO.getType())
                .warrantyTerms(createDTO.getWarrantyTerms())
                .notes(createDTO.getNotes())
                .serialNumber(createDTO.getSerialNumber())
                .imei(createDTO.getImei())
                .issuedBy(issuedBy)
                .status(Warranty.WarrantyStatus.ACTIVE)
                .build();

        Warranty savedWarranty = warrantyRepository.save(warranty);

        // Cache the warranty
        cacheWarranty(savedWarranty);

        log.info("Warranty created successfully with number: {}", warrantyNumber);
        return convertToResponseDTO(savedWarranty);
    }

    @Transactional(readOnly = true)
    public WarrantyResponseDTO getWarrantyById(Long id) {
        // Try to get from cache first
        WarrantyResponseDTO cachedWarranty = getCachedWarranty(id);
        if (cachedWarranty != null) {
            return cachedWarranty;
        }

        Warranty warranty = warrantyRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new UserException("Warranty not found with ID: " + id));

        WarrantyResponseDTO responseDTO = convertToResponseDTO(warranty);

        // Cache the result
        cacheWarrantyResponse(id, responseDTO);

        return responseDTO;
    }

    @Transactional(readOnly = true)
    public WarrantyResponseDTO getWarrantyByNumber(String warrantyNumber) {
        Warranty warranty = warrantyRepository.findByWarrantyNumber(warrantyNumber)
                .orElseThrow(() -> new UserException("Warranty not found with number: " + warrantyNumber));

        return convertToResponseDTO(warranty);
    }

    @Transactional(readOnly = true)
    public Page<WarrantyResponseDTO> searchWarranties(String keyword, Pageable pageable) {
        Page<Warranty> warranties = warrantyRepository.searchWarranties(keyword, pageable);
        return warranties.map(this::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public Page<WarrantyResponseDTO> getWarrantiesByCustomer(Long customerId, Pageable pageable) {
        Page<Warranty> warranties = warrantyRepository.findByCustomerId(customerId, pageable);
        return warranties.map(this::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public Page<WarrantyResponseDTO> getWarrantiesByStatus(Warranty.WarrantyStatus status, Pageable pageable) {
        Page<Warranty> warranties = warrantyRepository.findByStatus(status, pageable);
        return warranties.map(this::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<WarrantyResponseDTO> getExpiringWarranties(int days) {
        LocalDate startDate = LocalDate.now();
        LocalDate endDate = startDate.plusDays(days);

        List<Warranty> warranties = warrantyRepository.findWarrantiesExpiringBetween(startDate, endDate);
        return warranties.stream().map(this::convertToResponseDTO).toList();
    }

    @Transactional(readOnly = true)
    public List<WarrantyResponseDTO> getExpiredWarranties() {
        List<Warranty> warranties = warrantyRepository.findExpiredWarranties(LocalDate.now());
        return warranties.stream().map(this::convertToResponseDTO).toList();
    }

    public WarrantyResponseDTO updateWarrantyStatus(Long id, Warranty.WarrantyStatus status, String notes) {
        log.info("Updating warranty status for ID: {} to {}", id, status);

        Warranty warranty = warrantyRepository.findById(id)
                .orElseThrow(() -> new UserException("Warranty not found with ID: " + id));

        warranty.setStatus(status);
        if (notes != null) {
            String currentNotes = warranty.getNotes() != null ? warranty.getNotes() : "";
            warranty.setNotes(currentNotes + "\n" + LocalDate.now() + ": " + notes);
        }

        Warranty updatedWarranty = warrantyRepository.save(warranty);

        // Update cache
        cacheWarranty(updatedWarranty);

        log.info("Warranty status updated successfully for ID: {}", id);
        return convertToResponseDTO(updatedWarranty);
    }

    private String generateWarrantyNumber() {
        String prefix = "WTY";
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomPart = String.format("%04d", (int) (Math.random() * 10000));

        String warrantyNumber;
        do {
            warrantyNumber = prefix + datePart + randomPart;
            randomPart = String.format("%04d", (int) (Math.random() * 10000));
        } while (warrantyRepository.existsByWarrantyNumber(warrantyNumber));

        return warrantyNumber;
    }

    private WarrantyResponseDTO convertToResponseDTO(Warranty warranty) {
        return WarrantyResponseDTO.builder()
                .id(warranty.getId())
                .warrantyNumber(warranty.getWarrantyNumber())
                .productId(warranty.getProduct().getId())
                .productName(warranty.getProduct().getName())
                .productSku(warranty.getProduct().getSku())
                .customerId(warranty.getCustomer().getId())
                .customerName(warranty.getCustomer().getFirstName() + " " + warranty.getCustomer().getLastName())
                .customerPhone(warranty.getCustomer().getPhoneNumber())
                .orderId(warranty.getOrder() != null ? warranty.getOrder().getId() : null)
                .orderNumber(warranty.getOrder() != null ? warranty.getOrder().getOrderNumber() : null)
                .purchaseDate(warranty.getPurchaseDate())
                .warrantyStartDate(warranty.getWarrantyStartDate())
                .warrantyEndDate(warranty.getWarrantyEndDate())
                .warrantyPeriodMonths(warranty.getWarrantyPeriodMonths())
                .status(warranty.getStatus())
                .type(warranty.getType())
                .warrantyTerms(warranty.getWarrantyTerms())
                .notes(warranty.getNotes())
                .serialNumber(warranty.getSerialNumber())
                .imei(warranty.getImei())
                .issuedById(warranty.getIssuedBy() != null ? warranty.getIssuedBy().getId() : null)
                .issuedByName(warranty.getIssuedBy() != null ? warranty.getIssuedBy().getFullName() : null)
                .createdAt(warranty.getCreatedAt())
                .updatedAt(warranty.getUpdatedAt())
                .isActive(warranty.isActive())
                .daysRemaining(warranty.getDaysRemaining())
                .build();
    }

    // Cache methods
    private void cacheWarranty(Warranty warranty) {
        String key = WARRANTY_CACHE_PREFIX + warranty.getId();
        redisTemplate.opsForValue().set(key, convertToResponseDTO(warranty), CACHE_TTL, TimeUnit.HOURS);
    }

    private void cacheWarrantyResponse(Long id, WarrantyResponseDTO responseDTO) {
        String key = WARRANTY_CACHE_PREFIX + id;
        redisTemplate.opsForValue().set(key, responseDTO, CACHE_TTL, TimeUnit.HOURS);
    }

    private WarrantyResponseDTO getCachedWarranty(Long id) {
        String key = WARRANTY_CACHE_PREFIX + id;
        return (WarrantyResponseDTO) redisTemplate.opsForValue().get(key);
    }

    private void removeCachedWarranty(Long id) {
        String key = WARRANTY_CACHE_PREFIX + id;
        redisTemplate.delete(key);
    }
}
