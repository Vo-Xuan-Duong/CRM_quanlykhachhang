package com.example.Backend.dtos.salesorder;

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
public class SalesOrderItemResponse {

    private Long id;
    private Long skuId;
    private String productName;
    private List<String> imeis;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal lineTotal;
}
