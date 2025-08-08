package com.example.Backend.dtos.payment;

import com.example.Backend.models.Payment;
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
public class PaymentCreateDTO {
    @NotNull(message = "Order ID is required")
    private Long orderId;

    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be greater than 0")
    @Digits(integer = 10, fraction = 2, message = "Amount format is invalid")
    private BigDecimal amount;

    @NotNull(message = "Payment method is required")
    private Payment.PaymentMethod method;

    @NotNull(message = "Payment type is required")
    private Payment.PaymentType type;

    @Size(max = 100, message = "Transaction ID must not exceed 100 characters")
    private String transactionId;

    @Size(max = 100, message = "Reference number must not exceed 100 characters")
    private String referenceNumber;

    @Size(max = 4, message = "Card last four digits must be exactly 4 digits")
    @Pattern(regexp = "^[0-9]{4}$|^$", message = "Card last four digits must be 4 numbers")
    private String cardLastFourDigits;

    @Size(max = 50, message = "Card type must not exceed 50 characters")
    private String cardType;

    @Size(max = 100, message = "Bank name must not exceed 100 characters")
    private String bankName;

    @Size(max = 1000, message = "Notes must not exceed 1000 characters")
    private String notes;
}
