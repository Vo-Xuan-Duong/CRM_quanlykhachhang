package com.example.Backend.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "customer_loyalty")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerLoyalty {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false, unique = true)
    private Customer customer;

    @Column(nullable = false)
    @Builder.Default
    private Integer totalPoints = 0;

    @Column(nullable = false)
    @Builder.Default
    private Integer usedPoints = 0;

    @Column(nullable = false)
    @Builder.Default
    private Integer availablePoints = 0;

    @Column(nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal totalSpent = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private LoyaltyTier tier = LoyaltyTier.BRONZE;

    @Column
    private LocalDateTime lastPurchaseDate;

    @Column
    private LocalDateTime tierUpgradeDate;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public enum LoyaltyTier {
        BRONZE,    // 0-5M
        SILVER,    // 5M-15M
        GOLD,      // 15M-50M
        PLATINUM,  // 50M+
        VIP        // Special customers
    }

    // Helper methods
    public void addPoints(Integer points) {
        this.totalPoints += points;
        this.availablePoints += points;
    }

    public boolean usePoints(Integer points) {
        if (this.availablePoints >= points) {
            this.availablePoints -= points;
            this.usedPoints += points;
            return true;
        }
        return false;
    }

    public void addSpending(BigDecimal amount) {
        this.totalSpent = this.totalSpent.add(amount);
        this.lastPurchaseDate = LocalDateTime.now();
        updateTier();
    }

    private void updateTier() {
        LoyaltyTier newTier;
        BigDecimal spent = this.totalSpent;
        
        if (spent.compareTo(BigDecimal.valueOf(50_000_000)) >= 0) {
            newTier = LoyaltyTier.PLATINUM;
        } else if (spent.compareTo(BigDecimal.valueOf(15_000_000)) >= 0) {
            newTier = LoyaltyTier.GOLD;
        } else if (spent.compareTo(BigDecimal.valueOf(5_000_000)) >= 0) {
            newTier = LoyaltyTier.SILVER;
        } else {
            newTier = LoyaltyTier.BRONZE;
        }

        if (!newTier.equals(this.tier)) {
            this.tier = newTier;
            this.tierUpgradeDate = LocalDateTime.now();
        }
    }
}
