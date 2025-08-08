package com.example.Backend.dtos.warranty;

import com.example.Backend.models.Warranty;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WarrantyCreateDTO {
    @NotNull(message = "Product ID is required")
    private Long productId;

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    private Long orderId;

    @NotNull(message = "Purchase date is required")
    @PastOrPresent(message = "Purchase date cannot be in the future")
    private LocalDate purchaseDate;

    @NotNull(message = "Warranty start date is required")
    private LocalDate warrantyStartDate;

    @NotNull(message = "Warranty period is required")
    @Min(value = 1, message = "Warranty period must be at least 1 month")
    @Max(value = 120, message = "Warranty period cannot exceed 120 months")
    private Integer warrantyPeriodMonths;

    @NotNull(message = "Warranty type is required")
    private Warranty.WarrantyType type;

    @Size(max = 2000, message = "Warranty terms must not exceed 2000 characters")
    private String warrantyTerms;

    @Size(max = 1000, message = "Notes must not exceed 1000 characters")
    private String notes;

    @Size(max = 100, message = "Serial number must not exceed 100 characters")
    private String serialNumber;

    @Size(max = 100, message = "IMEI must not exceed 100 characters")
    @Pattern(regexp = "^[0-9]{15}$|^$", message = "IMEI must be 15 digits")
    private String imei;
}
