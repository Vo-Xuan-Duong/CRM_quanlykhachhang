package com.example.Backend.services;

import java.math.BigDecimal;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Backend.configs.LoyaltyConfig;
import com.example.Backend.exceptions.CustomerException;
import com.example.Backend.models.Customer;
import com.example.Backend.models.LoyaltyTransaction;
import com.example.Backend.repositorys.CustomerRepository;
import com.example.Backend.repositorys.LoyaltyTransactionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional
public class LoyaltyService {

    private final CustomerRepository customerRepository;
    private final LoyaltyTransactionRepository loyaltyTransactionRepository;
    private final LoyaltyConfig loyaltyConfig;

    public Integer getBalance(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new CustomerException("Không tìm thấy khách hàng với ID: " + customerId));
        return customer.getLoyaltyPoints();
    }

    public Page<LoyaltyTransaction> getHistory(Long customerId, Pageable pageable) {
        return loyaltyTransactionRepository.findByCustomer_Id(customerId, pageable);
    }

    public Integer earn(Long customerId, int points, String reference) {
        if (points <= 0) throw new IllegalArgumentException("Points must be positive");
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new CustomerException("Không tìm thấy khách hàng với ID: " + customerId));
        customer.setLoyaltyPoints(customer.getLoyaltyPoints() + points);
        updateTierAccordingToPoints(customer);
        customerRepository.save(customer);

        LoyaltyTransaction tx = LoyaltyTransaction.builder()
                .customer(customer)
                .type(LoyaltyTransaction.Type.EARN)
                .points(points)
                .reference(reference)
                .build();
        loyaltyTransactionRepository.save(tx);
        return customer.getLoyaltyPoints();
    }

    public Integer redeem(Long customerId, int points, String reference) {
        if (points <= 0) throw new IllegalArgumentException("Points must be positive");
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new CustomerException("Không tìm thấy khách hàng với ID: " + customerId));
        if (customer.getLoyaltyPoints() < points) {
            throw new IllegalArgumentException("Insufficient points");
        }
        customer.setLoyaltyPoints(customer.getLoyaltyPoints() - points);
        updateTierAccordingToPoints(customer);
        customerRepository.save(customer);

        LoyaltyTransaction tx = LoyaltyTransaction.builder()
                .customer(customer)
                .type(LoyaltyTransaction.Type.REDEEM)
                .points(points)
                .reference(reference)
                .build();
        loyaltyTransactionRepository.save(tx);
        return customer.getLoyaltyPoints();
    }

    private void updateTierAccordingToPoints(Customer customer) {
        int pts = customer.getLoyaltyPoints() != null ? customer.getLoyaltyPoints() : 0;
        if (pts >= loyaltyConfig.getVipThreshold()) {
            customer.setTier(Customer.CustomerTier.VIP);
        } else if (pts >= loyaltyConfig.getPotentialThreshold()) {
            customer.setTier(Customer.CustomerTier.POTENTIAL);
        } else {
            customer.setTier(Customer.CustomerTier.REGULAR);
        }
    }

    public Integer earnForOrder(Long customerId, BigDecimal paidAmount, String orderId) {
        if (paidAmount == null || paidAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return getBalance(customerId);
        }
        long per = Math.max(1, loyaltyConfig.getEarnPerAmount());
        int perPoints = Math.max(1, loyaltyConfig.getEarnPoints());
        int points = paidAmount.divide(BigDecimal.valueOf(per)).intValue() * perPoints;
        if (points <= 0) return getBalance(customerId);
        return earn(customerId, points, orderId);
    }
}


