package com.example.Backend.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "marketing_campaigns")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MarketingCampaign {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CampaignType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private CampaignStatus status = CampaignStatus.DRAFT;

    @Column(nullable = false)
    private LocalDateTime startDate;

    @Column(nullable = false)
    private LocalDateTime endDate;

    @Column(columnDefinition = "TEXT")
    private String content;

    @Column(length = 50)
    private String discountCode;

    @Column
    private Integer discountPercentage;

    @Column
    private Integer targetAgeMin;

    @Column
    private Integer targetAgeMax;

    @Enumerated(EnumType.STRING)
    private Customer.Gender targetGender;

    @Enumerated(EnumType.STRING)
    private CustomerLoyalty.LoyaltyTier targetTier;

    @Column
    private Integer sentCount = 0;

    @Column
    private Integer openCount = 0;

    @Column
    private Integer clickCount = 0;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public enum CampaignType {
        EMAIL,           // Email marketing
        SMS,             // SMS marketing
        PUSH_NOTIFICATION, // Push notification
        BIRTHDAY_PROMOTION, // Khuyến mãi sinh nhật
        LOYALTY_REWARD,    // Thưởng khách hàng thân thiết
        NEW_PRODUCT,       // Giới thiệu sản phẩm mới
        SEASONAL_SALE,     // Khuyến mãi theo mùa
        WINBACK           // Thu hồi khách hàng
    }

    public enum CampaignStatus {
        DRAFT,      // Bản nháp
        SCHEDULED,  // Đã lên lịch
        RUNNING,    // Đang chạy
        COMPLETED,  // Hoàn thành
        PAUSED,     // Tạm dừng
        CANCELLED   // Đã hủy
    }

    // Helper methods
    public double getOpenRate() {
        return sentCount > 0 ? (double) openCount / sentCount * 100 : 0;
    }

    public double getClickRate() {
        return openCount > 0 ? (double) clickCount / openCount * 100 : 0;
    }

    public boolean isActive() {
        return status == CampaignStatus.RUNNING && 
               LocalDateTime.now().isAfter(startDate) && 
               LocalDateTime.now().isBefore(endDate);
    }
}
