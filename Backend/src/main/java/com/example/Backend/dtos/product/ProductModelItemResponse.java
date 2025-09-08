package com.example.Backend.dtos.product;

import com.example.Backend.dtos.spec.SpecFull;
import com.example.Backend.models.ProductModel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductModelItemResponse {

    private Long id;
    private String brandName;
    private String name;
    private ProductModel.ProductCategory category;
    private Integer defaultWarrantyMonths;
    private String description;
    private SpecFull specFull;
    private Boolean isActive;
}
