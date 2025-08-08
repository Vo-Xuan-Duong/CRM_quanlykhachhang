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
@Table(name = "customer_feedback")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerFeedback {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private Order order;

    @Column(nullable = false, length = 200)
    private String subject;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FeedbackType type;

    @Column(nullable = false)
    @Builder.Default
    private Integer rating = 5; // 1-5 stars

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private FeedbackStatus status = FeedbackStatus.NEW;

    @Column(columnDefinition = "TEXT")
    private String response;

    @Column
    private LocalDateTime respondedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "responded_by")
    private User respondedBy;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public enum FeedbackType {
        COMPLAINT,      // Khiếu nại
        COMPLIMENT,     // Khen ngợi
        SUGGESTION,     // Góp ý
        REVIEW,         // Đánh giá
        SUPPORT_REQUEST, // Yêu cầu hỗ trợ
        WARRANTY_ISSUE,  // Vấn đề bảo hành
        PRODUCT_INQUIRY, // Hỏi về sản phẩm
        GENERAL         // Tổng quát
    }

    public enum FeedbackStatus {
        NEW,           // Mới
        IN_PROGRESS,   // Đang xử lý
        RESOLVED,      // Đã giải quyết
        CLOSED         // Đã đóng
    }

    // Helper methods
    public void respond(String responseContent, User user) {
        this.response = responseContent;
        this.respondedAt = LocalDateTime.now();
        this.respondedBy = user;
        this.status = FeedbackStatus.RESOLVED;
    }

    public boolean isPositive() {
        return this.rating >= 4;
    }

    public boolean isNegative() {
        return this.rating <= 2;
    }

    public boolean requiresUrgentAttention() {
        return (type == FeedbackType.COMPLAINT || type == FeedbackType.WARRANTY_ISSUE) 
               && status == FeedbackStatus.NEW 
               && rating <= 2;
    }

    public long getDaysSinceCreated() {
        return java.time.temporal.ChronoUnit.DAYS.between(createdAt, LocalDateTime.now());
    }
}
