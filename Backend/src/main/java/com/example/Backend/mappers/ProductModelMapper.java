package com.example.Backend.mappers;

import com.example.Backend.dtos.product.ProductModelItemResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.example.Backend.dtos.product.ProductModelResponse;
import com.example.Backend.dtos.spec.SpecFull;
import com.example.Backend.models.ProductModel;
import com.example.Backend.services.SpecService;

@Component
public class ProductModelMapper {

    @Autowired
    private SpecService specService;

    public ProductModelItemResponse toResponseItem(ProductModel productModel) {
        if (productModel == null) {
            return null;
        }

        // Lấy thông tin specifications
        SpecFull specFull = null;
        try {
            specFull = specService.getSpecFullByModelId(productModel.getId());
        } catch (Exception e) {
            // Nếu không lấy được specs, để null
            specFull = null;
        }

        return ProductModelItemResponse.builder()
                .id(productModel.getId())
                .brandName(productModel.getBrand().getName())
                .name(productModel.getName())
                .category(productModel.getCategory())
                .defaultWarrantyMonths(productModel.getDefaultWarrantyMonths())
                .description(productModel.getDescription())
                .specFull(specFull)
                .isActive(productModel.getIsActive())
                .build();
    }

    public ProductModelResponse toResponse(ProductModel productModel) {
        if (productModel == null) {
            return null;
        }
        return ProductModelResponse.builder()
                .id(productModel.getId())
                .brandName(productModel.getBrand().getName())
                .name(productModel.getName())
                .category(productModel.getCategory())
                .defaultWarrantyMonths(productModel.getDefaultWarrantyMonths())
                .description(productModel.getDescription())
                .isActive(productModel.getIsActive())
                .createdAt(productModel.getCreatedAt())
                .updatedAt(productModel.getUpdatedAt())
                .build();
    }

}

