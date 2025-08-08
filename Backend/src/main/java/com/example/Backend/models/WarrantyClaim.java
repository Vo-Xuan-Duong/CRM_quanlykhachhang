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
@Table(name = "warranty_claims")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WarrantyClaim {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String claimNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "warranty_id", nullable = false)
    private Warranty warranty;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(nullable = false, length = 200)
    private String issueDescription;

    @Column(columnDefinition = "TEXT")
    private String detailedDescription;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ClaimStatus status = ClaimStatus.SUBMITTED;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ClaimType type;

    @Enumerated(EnumType.STRING)
    private Priority priority;

    @Column(precision = 10, scale = 2)
    private BigDecimal estimatedCost;

    @Column(precision = 10, scale = 2)
    private BigDecimal actualCost;

    @Column(columnDefinition = "TEXT")
    private String resolution;

    @Column(columnDefinition = "TEXT")
    private String technicianNotes;

    @Column
    private LocalDateTime submittedAt;

    @Column
    private LocalDateTime reviewedAt;

    @Column
    private LocalDateTime approvedAt;

    @Column
    private LocalDateTime completedAt;

    @Column
    private LocalDateTime rejectedAt;

    @Column(columnDefinition = "TEXT")
    private String rejectionReason;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submitted_by")
    private User submittedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    private User reviewedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_technician")
    private User assignedTechnician;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public enum ClaimStatus {
        SUBMITTED, UNDER_REVIEW, APPROVED, IN_PROGRESS,
        COMPLETED, REJECTED, CANCELLED, ON_HOLD
    }

    public enum ClaimType {
        REPAIR, REPLACEMENT, REFUND, PARTS_REPLACEMENT,
        SOFTWARE_ISSUE, HARDWARE_ISSUE
    }

    public enum Priority {
        LOW, MEDIUM, HIGH, URGENT
    }

    public boolean isActive() {
        return status == ClaimStatus.SUBMITTED ||
               status == ClaimStatus.UNDER_REVIEW ||
               status == ClaimStatus.APPROVED ||
               status == ClaimStatus.IN_PROGRESS;
    }

    public boolean isCompleted() {
        return status == ClaimStatus.COMPLETED ||
               status == ClaimStatus.REJECTED ||
               status == ClaimStatus.CANCELLED;
    }
}
