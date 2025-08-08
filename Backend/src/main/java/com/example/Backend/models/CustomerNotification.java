package com.example.Backend.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "customer_notifications")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerNotification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NotificationType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NotificationChannel channel;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private NotificationStatus status = NotificationStatus.PENDING;

    @Column
    private LocalDateTime scheduledAt;

    @Column
    private LocalDateTime sentAt;

    @Column
    private LocalDateTime readAt;

    @Column(columnDefinition = "TEXT")
    private String errorMessage;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "campaign_id")
    private MarketingCampaign campaign;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    public enum NotificationType {
        PROMOTION,           // Khuyến mãi
        BIRTHDAY_GREETING,   // Chúc mừng sinh nhật
        WARRANTY_REMINDER,   // Nhắc nhở bảo hành
        LOYALTY_REWARD,      // Thưởng tích điểm
        NEW_PRODUCT,         // Sản phẩm mới
        ORDER_UPDATE,        // Cập nhật đơn hàng
        PAYMENT_REMINDER,    // Nhắc nhở thanh toán
        SATISFACTION_SURVEY, // Khảo sát hài lòng
        GENERAL_INFO         // Thông tin chung
    }

    public enum NotificationChannel {
        EMAIL,               // Email
        SMS,                 // SMS
        PUSH_NOTIFICATION,   // Push notification
        IN_APP              // Thông báo trong app
    }

    public enum NotificationStatus {
        PENDING,    // Chờ gửi
        SENT,       // Đã gửi
        DELIVERED,  // Đã nhận
        READ,       // Đã đọc
        FAILED      // Gửi thất bại
    }

    // Helper methods
    public void markAsSent() {
        this.status = NotificationStatus.SENT;
        this.sentAt = LocalDateTime.now();
    }

    public void markAsRead() {
        this.status = NotificationStatus.READ;
        this.readAt = LocalDateTime.now();
    }

    public void markAsFailed(String errorMessage) {
        this.status = NotificationStatus.FAILED;
        this.errorMessage = errorMessage;
    }

    public boolean isRead() {
        return this.readAt != null;
    }

    public boolean isScheduled() {
        return this.scheduledAt != null && this.scheduledAt.isAfter(LocalDateTime.now());
    }
}
