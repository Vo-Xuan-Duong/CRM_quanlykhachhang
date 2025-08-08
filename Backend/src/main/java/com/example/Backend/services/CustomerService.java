package com.example.Backend.services;

import com.example.Backend.dtos.customer.CustomerCreateDTO;
import com.example.Backend.dtos.customer.CustomerResponseDTO;
import com.example.Backend.dtos.customer.CustomerUpdateDTO;
import com.example.Backend.exceptions.UserException;
import com.example.Backend.models.Customer;
import com.example.Backend.repositorys.CustomerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final RedisTemplate<String, Object> redisTemplate;
    private static final String CUSTOMER_CACHE_PREFIX = "customer:";
    private static final long CACHE_TTL = 1; // 1 hour

    public CustomerResponseDTO createCustomer(CustomerCreateDTO createDTO) {
        log.info("Creating new customer with phone: {}", createDTO.getPhoneNumber());

        // Validate phone number uniqueness
        if (customerRepository.existsByPhoneNumber(createDTO.getPhoneNumber())) {
            throw new UserException("Phone number already exists");
        }

        // Validate email uniqueness if provided
        if (createDTO.getEmail() != null && customerRepository.existsByEmail(createDTO.getEmail())) {
            throw new UserException("Email already exists");
        }

        Customer customer = Customer.builder()
                .firstName(createDTO.getFirstName())
                .lastName(createDTO.getLastName())
                .phoneNumber(createDTO.getPhoneNumber())
                .email(createDTO.getEmail())
                .address(createDTO.getAddress())
                .dateOfBirth(createDTO.getDateOfBirth())
                .gender(createDTO.getGender())
                .city(createDTO.getCity())
                .district(createDTO.getDistrict())
                .postalCode(createDTO.getPostalCode())
                .notes(createDTO.getNotes())
                .status(Customer.CustomerStatus.ACTIVE)
                .build();

        Customer savedCustomer = customerRepository.save(customer);

        // Cache the customer
        cacheCustomer(savedCustomer);

        log.info("Customer created successfully with ID: {}", savedCustomer.getId());
        return convertToResponseDTO(savedCustomer);
    }

    @Transactional(readOnly = true)
    public CustomerResponseDTO getCustomerById(Long id) {
        // Try to get from cache first
        CustomerResponseDTO cachedCustomer = getCachedCustomer(id);
        if (cachedCustomer != null) {
            return cachedCustomer;
        }

        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new UserException("Customer not found with ID: " + id));

        CustomerResponseDTO responseDTO = convertToResponseDTO(customer);

        // Cache the result
        cacheCustomerResponse(id, responseDTO);

        return responseDTO;
    }

    public CustomerResponseDTO updateCustomer(Long id, CustomerUpdateDTO updateDTO) {
        log.info("Updating customer with ID: {}", id);

        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new UserException("Customer not found with ID: " + id));

        // Validate phone number uniqueness if changed
        if (updateDTO.getPhoneNumber() != null &&
            !updateDTO.getPhoneNumber().equals(customer.getPhoneNumber()) &&
            customerRepository.existsByPhoneNumber(updateDTO.getPhoneNumber())) {
            throw new UserException("Phone number already exists");
        }

        // Validate email uniqueness if changed
        if (updateDTO.getEmail() != null &&
            !updateDTO.getEmail().equals(customer.getEmail()) &&
            customerRepository.existsByEmail(updateDTO.getEmail())) {
            throw new UserException("Email already exists");
        }

        // Update fields if provided
        if (updateDTO.getFirstName() != null) customer.setFirstName(updateDTO.getFirstName());
        if (updateDTO.getLastName() != null) customer.setLastName(updateDTO.getLastName());
        if (updateDTO.getPhoneNumber() != null) customer.setPhoneNumber(updateDTO.getPhoneNumber());
        if (updateDTO.getEmail() != null) customer.setEmail(updateDTO.getEmail());
        if (updateDTO.getAddress() != null) customer.setAddress(updateDTO.getAddress());
        if (updateDTO.getDateOfBirth() != null) customer.setDateOfBirth(updateDTO.getDateOfBirth());
        if (updateDTO.getGender() != null) customer.setGender(updateDTO.getGender());
        if (updateDTO.getStatus() != null) customer.setStatus(updateDTO.getStatus());
        if (updateDTO.getCity() != null) customer.setCity(updateDTO.getCity());
        if (updateDTO.getDistrict() != null) customer.setDistrict(updateDTO.getDistrict());
        if (updateDTO.getPostalCode() != null) customer.setPostalCode(updateDTO.getPostalCode());
        if (updateDTO.getNotes() != null) customer.setNotes(updateDTO.getNotes());

        Customer updatedCustomer = customerRepository.save(customer);

        // Update cache
        cacheCustomer(updatedCustomer);

        log.info("Customer updated successfully with ID: {}", id);
        return convertToResponseDTO(updatedCustomer);
    }

    public void deleteCustomer(Long id) {
        log.info("Deleting customer with ID: {}", id);

        Customer customer = customerRepository.findById(id)
                .orElseThrow(() -> new UserException("Customer not found with ID: " + id));

        customerRepository.delete(customer);

        // Remove from cache
        removeCachedCustomer(id);

        log.info("Customer deleted successfully with ID: {}", id);
    }

    @Transactional(readOnly = true)
    public Page<CustomerResponseDTO> searchCustomers(String keyword, Pageable pageable) {
        Page<Customer> customers = customerRepository.searchCustomers(keyword, pageable);
        return customers.map(this::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public Page<CustomerResponseDTO> getCustomersByStatus(Customer.CustomerStatus status, Pageable pageable) {
        Page<Customer> customers = customerRepository.findByStatus(status, pageable);
        return customers.map(this::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<CustomerResponseDTO> getNewCustomers(LocalDateTime startDate, LocalDateTime endDate) {
        List<Customer> customers = customerRepository.findByCreatedAtBetween(startDate, endDate);
        return customers.stream().map(this::convertToResponseDTO).toList();
    }

    private CustomerResponseDTO convertToResponseDTO(Customer customer) {
        return CustomerResponseDTO.builder()
                .id(customer.getId())
                .firstName(customer.getFirstName())
                .lastName(customer.getLastName())
                .phoneNumber(customer.getPhoneNumber())
                .email(customer.getEmail())
                .address(customer.getAddress())
                .dateOfBirth(customer.getDateOfBirth())
                .gender(customer.getGender())
                .status(customer.getStatus())
                .city(customer.getCity())
                .district(customer.getDistrict())
                .postalCode(customer.getPostalCode())
                .notes(customer.getNotes())
                .createdAt(customer.getCreatedAt())
                .updatedAt(customer.getUpdatedAt())
                .totalOrders(customer.getOrders() != null ? customer.getOrders().size() : 0)
                .build();
    }

    private void cacheCustomer(Customer customer) {
        String key = CUSTOMER_CACHE_PREFIX + customer.getId();
        redisTemplate.opsForValue().set(key, convertToResponseDTO(customer), CACHE_TTL, TimeUnit.HOURS);
    }

    private void cacheCustomerResponse(Long id, CustomerResponseDTO responseDTO) {
        String key = CUSTOMER_CACHE_PREFIX + id;
        redisTemplate.opsForValue().set(key, responseDTO, CACHE_TTL, TimeUnit.HOURS);
    }

    private CustomerResponseDTO getCachedCustomer(Long id) {
        String key = CUSTOMER_CACHE_PREFIX + id;
        return (CustomerResponseDTO) redisTemplate.opsForValue().get(key);
    }

    private void removeCachedCustomer(Long id) {
        String key = CUSTOMER_CACHE_PREFIX + id;
        redisTemplate.delete(key);
    }
}
