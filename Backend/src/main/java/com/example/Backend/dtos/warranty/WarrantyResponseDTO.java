package com.example.Backend.dtos.warranty;

import com.example.Backend.models.Warranty;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WarrantyResponseDTO {
    private Long id;
    private String warrantyNumber;
    private Long productId;
    private String productName;
    private String productSku;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private Long orderId;
    private String orderNumber;
    private LocalDate purchaseDate;
    private LocalDate warrantyStartDate;
    private LocalDate warrantyEndDate;
    private Integer warrantyPeriodMonths;
    private Warranty.WarrantyStatus status;
    private Warranty.WarrantyType type;
    private String warrantyTerms;
    private String notes;
    private String serialNumber;
    private String imei;
    private Long issuedById;
    private String issuedByName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Boolean isActive;
    private Long daysRemaining;
    private String statusDescription;

    public String getStatusDescription() {
        if (status == null) return "Unknown";

        switch (status) {
            case ACTIVE:
                return isActive != null && isActive ? "Active" : "Expired";
            case EXPIRED:
                return "Expired";
            case CLAIMED:
                return "Claimed";
            case VOIDED:
                return "Voided";
            case TRANSFERRED:
                return "Transferred";
            default:
                return status.toString();
        }
    }
}
