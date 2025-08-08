package com.example.Backend.dtos.warranty;

import com.example.Backend.models.WarrantyClaim;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WarrantyClaimResponseDTO {
    private Long id;
    private String claimNumber;
    private Long warrantyId;
    private String warrantyNumber;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private String productName;
    private String productSku;
    private String issueDescription;
    private String detailedDescription;
    private WarrantyClaim.ClaimStatus status;
    private WarrantyClaim.ClaimType type;
    private WarrantyClaim.Priority priority;
    private BigDecimal estimatedCost;
    private BigDecimal actualCost;
    private String resolution;
    private String technicianNotes;
    private LocalDateTime submittedAt;
    private LocalDateTime reviewedAt;
    private LocalDateTime approvedAt;
    private LocalDateTime completedAt;
    private LocalDateTime rejectedAt;
    private String rejectionReason;
    private Long submittedById;
    private String submittedByName;
    private Long reviewedById;
    private String reviewedByName;
    private Long assignedTechnicianId;
    private String assignedTechnicianName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Boolean isActive;
    private Boolean isCompleted;
    private String statusDescription;

    public String getStatusDescription() {
        if (status == null) return "Unknown";

        switch (status) {
            case SUBMITTED:
                return "Submitted";
            case UNDER_REVIEW:
                return "Under Review";
            case APPROVED:
                return "Approved";
            case IN_PROGRESS:
                return "In Progress";
            case COMPLETED:
                return "Completed";
            case REJECTED:
                return "Rejected";
            case CANCELLED:
                return "Cancelled";
            case ON_HOLD:
                return "On Hold";
            default:
                return status.toString();
        }
    }

    public String getPriorityDescription() {
        if (priority == null) return "Medium";

        switch (priority) {
            case LOW:
                return "Low";
            case MEDIUM:
                return "Medium";
            case HIGH:
                return "High";
            case URGENT:
                return "Urgent";
            default:
                return priority.toString();
        }
    }
}
