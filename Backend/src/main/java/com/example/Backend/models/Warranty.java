package com.example.Backend.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "warranties")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Warranty {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String warrantyNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private Order order;

    @Column(nullable = false)
    private LocalDate purchaseDate;

    @Column(nullable = false)
    private LocalDate warrantyStartDate;

    @Column(nullable = false)
    private LocalDate warrantyEndDate;

    @Column(nullable = false)
    private Integer warrantyPeriodMonths;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private WarrantyStatus status = WarrantyStatus.ACTIVE;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private WarrantyType type;

    @Column(columnDefinition = "TEXT")
    private String warrantyTerms;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(length = 100)
    private String serialNumber;

    @Column(length = 100)
    private String imei;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "issued_by")
    private User issuedBy;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public enum WarrantyStatus {
        ACTIVE, EXPIRED, CLAIMED, VOIDED, TRANSFERRED
    }

    public enum WarrantyType {
        MANUFACTURER, EXTENDED, STORE, PREMIUM
    }

    public boolean isActive() {
        return status == WarrantyStatus.ACTIVE &&
               LocalDate.now().isBefore(warrantyEndDate.plusDays(1));
    }

    public long getDaysRemaining() {
        if (status != WarrantyStatus.ACTIVE) {
            return 0;
        }
        LocalDate now = LocalDate.now();
        return now.isBefore(warrantyEndDate) ?
               now.until(warrantyEndDate).getDays() : 0;
    }
}
