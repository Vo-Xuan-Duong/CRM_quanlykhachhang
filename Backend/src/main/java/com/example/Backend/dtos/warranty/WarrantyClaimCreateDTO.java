package com.example.Backend.dtos.warranty;

import com.example.Backend.models.WarrantyClaim;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WarrantyClaimCreateDTO {
    @NotNull(message = "Warranty ID is required")
    private Long warrantyId;

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @NotBlank(message = "Issue description is required")
    @Size(max = 200, message = "Issue description must not exceed 200 characters")
    private String issueDescription;

    @Size(max = 2000, message = "Detailed description must not exceed 2000 characters")
    private String detailedDescription;

    @NotNull(message = "Claim type is required")
    private WarrantyClaim.ClaimType type;

    private WarrantyClaim.Priority priority;

    @DecimalMin(value = "0.0", message = "Estimated cost must be non-negative")
    @Digits(integer = 8, fraction = 2, message = "Estimated cost format is invalid")
    private BigDecimal estimatedCost;

    @Size(max = 1000, message = "Technician notes must not exceed 1000 characters")
    private String technicianNotes;

    private Long assignedTechnicianId;
}
