package com.example.Backend.services;

import com.example.Backend.dtos.customercare.CustomerLoyaltyDto;
import com.example.Backend.models.Customer;
import com.example.Backend.models.CustomerLoyalty;
import com.example.Backend.models.Order;
import com.example.Backend.repositorys.CustomerLoyaltyRepository;
import com.example.Backend.repositorys.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional
public class CustomerLoyaltyService {

    private final CustomerLoyaltyRepository loyaltyRepository;
    private final CustomerRepository customerRepository;

    public CustomerLoyaltyDto createLoyaltyAccount(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Customer not found"));

        // Check if loyalty account already exists
        Optional<CustomerLoyalty> existing = loyaltyRepository.findByCustomerId(customerId);
        if (existing.isPresent()) {
            throw new RuntimeException("Loyalty account already exists for this customer");
        }

        CustomerLoyalty loyalty = CustomerLoyalty.builder()
                .customer(customer)
                .totalPoints(0)
                .usedPoints(0)
                .availablePoints(0)
                .totalSpent(BigDecimal.ZERO)
                .tier(CustomerLoyalty.LoyaltyTier.BRONZE)
                .build();

        CustomerLoyalty saved = loyaltyRepository.save(loyalty);
        return convertToDto(saved);
    }

    public CustomerLoyaltyDto getLoyaltyByCustomerId(Long customerId) {
        CustomerLoyalty loyalty = loyaltyRepository.findByCustomerId(customerId)
                .orElseThrow(() -> new RuntimeException("Loyalty account not found"));
        return convertToDto(loyalty);
    }

    public CustomerLoyaltyDto addPurchase(Long customerId, BigDecimal amount) {
        CustomerLoyalty loyalty = loyaltyRepository.findByCustomerId(customerId)
                .orElseThrow(() -> new RuntimeException("Loyalty account not found"));

        // Add spending and calculate points (1 point per 10,000 VND)
        loyalty.addSpending(amount);
        int pointsEarned = amount.divide(BigDecimal.valueOf(10000)).intValue();
        loyalty.addPoints(pointsEarned);

        CustomerLoyalty saved = loyaltyRepository.save(loyalty);
        return convertToDto(saved);
    }

    public CustomerLoyaltyDto redeemPoints(Long customerId, Integer points) {
        CustomerLoyalty loyalty = loyaltyRepository.findByCustomerId(customerId)
                .orElseThrow(() -> new RuntimeException("Loyalty account not found"));

        if (!loyalty.usePoints(points)) {
            throw new RuntimeException("Insufficient points");
        }

        CustomerLoyalty saved = loyaltyRepository.save(loyalty);
        return convertToDto(saved);
    }

    public Page<CustomerLoyaltyDto> getCustomersByTier(CustomerLoyalty.LoyaltyTier tier, Pageable pageable) {
        Page<CustomerLoyalty> loyalties = loyaltyRepository.findByTier(tier, pageable);
        return loyalties.map(this::convertToDto);
    }

    public List<CustomerLoyaltyDto> getTopSpenders(int limit) {
        Pageable pageable = Pageable.ofSize(limit);
        Page<CustomerLoyalty> topSpenders = loyaltyRepository.findTopSpenders(pageable);
        return topSpenders.getContent().stream()
                .map(this::convertToDto)
                .toList();
    }

    public List<CustomerLoyaltyDto> getInactiveCustomers(int days) {
        LocalDateTime threshold = LocalDateTime.now().minusDays(days);
        List<CustomerLoyalty> inactive = loyaltyRepository.findInactiveCustomers(threshold);
        return inactive.stream()
                .map(this::convertToDto)
                .toList();
    }

    public List<CustomerLoyaltyDto> getCustomersWithMinPoints(Integer minPoints) {
        List<CustomerLoyalty> customers = loyaltyRepository.findCustomersWithMinPoints(minPoints);
        return customers.stream()
                .map(this::convertToDto)
                .toList();
    }

    public CustomerLoyaltyDto adjustPoints(Long customerId, Integer pointsAdjustment, String reason) {
        CustomerLoyalty loyalty = loyaltyRepository.findByCustomerId(customerId)
                .orElseThrow(() -> new RuntimeException("Loyalty account not found"));

        if (pointsAdjustment > 0) {
            loyalty.addPoints(pointsAdjustment);
        } else {
            // For negative adjustments, we need to check if there are enough points
            if (!loyalty.usePoints(Math.abs(pointsAdjustment))) {
                throw new RuntimeException("Insufficient points for adjustment");
            }
        }

        CustomerLoyalty saved = loyaltyRepository.save(loyalty);
        return convertToDto(saved);
    }

    private CustomerLoyaltyDto convertToDto(CustomerLoyalty loyalty) {
        return CustomerLoyaltyDto.builder()
                .id(loyalty.getId())
                .customerId(loyalty.getCustomer().getId())
                .customerName(loyalty.getCustomer().getFirstName() + " " + loyalty.getCustomer().getLastName())
                .customerPhone(loyalty.getCustomer().getPhoneNumber())
                .totalPoints(loyalty.getTotalPoints())
                .usedPoints(loyalty.getUsedPoints())
                .availablePoints(loyalty.getAvailablePoints())
                .totalSpent(loyalty.getTotalSpent())
                .tier(loyalty.getTier().name())
                .lastPurchaseDate(loyalty.getLastPurchaseDate())
                .tierUpgradeDate(loyalty.getTierUpgradeDate())
                .createdAt(loyalty.getCreatedAt())
                .updatedAt(loyalty.getUpdatedAt())
                .build();
    }
}
