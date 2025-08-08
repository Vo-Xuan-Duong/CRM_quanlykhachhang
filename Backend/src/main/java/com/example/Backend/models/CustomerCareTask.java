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
@Table(name = "customer_care_tasks")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerCareTask {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private TaskStatus status = TaskStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    @Column(nullable = false)
    private LocalDateTime dueDate;

    @Column
    private LocalDateTime completedAt;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(columnDefinition = "TEXT")
    private String completionNotes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_to")
    private User assignedTo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public enum TaskType {
        FOLLOW_UP_CALL,      // Gọi điện theo dõi
        BIRTHDAY_GREETING,   // Chúc mừng sinh nhật
        WARRANTY_REMINDER,   // Nhắc nhở bảo hành
        SATISFACTION_SURVEY, // Khảo sát hài lòng
        WINBACK_CONTACT,     // Liên hệ thu hồi khách hàng
        LOYALTY_REWARD,      // Tặng thưởng khách hàng thân thiết
        PRODUCT_INTRODUCTION, // Giới thiệu sản phẩm mới
        COMPLAINT_RESOLUTION, // Giải quyết khiếu nại
        SERVICE_UPGRADE,     // Nâng cấp dịch vụ
        GENERAL_CARE         // Chăm sóc tổng quát
    }

    public enum TaskStatus {
        PENDING,     // Chờ xử lý
        IN_PROGRESS, // Đang xử lý
        COMPLETED,   // Hoàn thành
        CANCELLED,   // Đã hủy
        OVERDUE      // Quá hạn
    }

    public enum Priority {
        LOW,         // Thấp
        MEDIUM,      // Trung bình
        HIGH,        // Cao
        URGENT       // Khẩn cấp
    }

    // Helper methods
    public boolean isOverdue() {
        return status != TaskStatus.COMPLETED && 
               status != TaskStatus.CANCELLED && 
               LocalDateTime.now().isAfter(dueDate);
    }

    public void markCompleted(String completionNotes) {
        this.status = TaskStatus.COMPLETED;
        this.completedAt = LocalDateTime.now();
        this.completionNotes = completionNotes;
    }

    public long getDaysUntilDue() {
        return java.time.temporal.ChronoUnit.DAYS.between(LocalDateTime.now(), dueDate);
    }
}
