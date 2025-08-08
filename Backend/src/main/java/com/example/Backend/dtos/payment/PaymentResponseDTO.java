package com.example.Backend.dtos.payment;

import com.example.Backend.models.Payment;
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
public class PaymentResponseDTO {
    private Long id;
    private String paymentNumber;
    private Long orderId;
    private String orderNumber;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private BigDecimal amount;
    private Payment.PaymentMethod method;
    private Payment.PaymentStatus status;
    private Payment.PaymentType type;
    private String transactionId;
    private String referenceNumber;
    private String cardLastFourDigits;
    private String cardType;
    private String bankName;
    private String gatewayResponse;
    private String notes;
    private LocalDateTime processedAt;
    private LocalDateTime refundedAt;
    private BigDecimal refundAmount;
    private String refundReason;
    private Long processedById;
    private String processedByName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Boolean isCompleted;
    private Boolean canBeRefunded;
    private BigDecimal refundableAmount;
    private String statusDescription;

    public String getStatusDescription() {
        if (status == null) return "Unknown";

        switch (status) {
            case PENDING:
                return "Pending";
            case PROCESSING:
                return "Processing";
            case COMPLETED:
                return "Completed";
            case FAILED:
                return "Failed";
            case CANCELLED:
                return "Cancelled";
            case REFUNDED:
                return "Refunded";
            case PARTIAL_REFUNDED:
                return "Partially Refunded";
            case CHARGEBACK:
                return "Chargeback";
            default:
                return status.toString();
        }
    }

    public String getMethodDescription() {
        if (method == null) return "Unknown";

        switch (method) {
            case CASH:
                return "Cash";
            case CREDIT_CARD:
                return "Credit Card";
            case DEBIT_CARD:
                return "Debit Card";
            case BANK_TRANSFER:
                return "Bank Transfer";
            case E_WALLET:
                return "E-Wallet";
            case QR_CODE:
                return "QR Code";
            case INSTALLMENT:
                return "Installment";
            case CRYPTO:
                return "Cryptocurrency";
            case CHECK:
                return "Check";
            default:
                return method.toString();
        }
    }
}
