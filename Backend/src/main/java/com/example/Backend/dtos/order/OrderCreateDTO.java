package com.example.Backend.dtos.order;

import com.example.Backend.models.Order;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderCreateDTO {
    @NotNull(message = "Customer ID is required")
    private Long customerId;

    @NotEmpty(message = "Order items cannot be empty")
    private List<OrderItemCreateDTO> orderItems;

    @DecimalMin(value = "0.0", message = "Discount amount must be non-negative")
    @Digits(integer = 10, fraction = 2, message = "Discount amount format is invalid")
    @Builder.Default
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @NotNull(message = "Payment method is required")
    private Order.PaymentMethod paymentMethod;

    @Size(max = 500, message = "Shipping address must not exceed 500 characters")
    private String shippingAddress;

    @Size(max = 1000, message = "Notes must not exceed 1000 characters")
    private String notes;

    private Long salesPersonId;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderItemCreateDTO {
        @NotNull(message = "Product ID is required")
        private Long productId;

        @NotNull(message = "Quantity is required")
        @Min(value = 1, message = "Quantity must be at least 1")
        private Integer quantity;

        @DecimalMin(value = "0.0", message = "Discount amount must be non-negative")
        @Digits(integer = 8, fraction = 2, message = "Discount amount format is invalid")
        @Builder.Default
        private BigDecimal discountAmount = BigDecimal.ZERO;
    }
}
