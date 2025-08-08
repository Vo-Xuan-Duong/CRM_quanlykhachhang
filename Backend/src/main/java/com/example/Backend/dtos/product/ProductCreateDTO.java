package com.example.Backend.dtos.product;

import java.math.BigDecimal;

import com.example.Backend.models.Product;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductCreateDTO {
    // Thông tin cơ bản
    @NotBlank(message = "Product name is required")
    @Size(max = 200, message = "Product name must not exceed 200 characters")
    private String name;

    @NotBlank(message = "SKU is required")
    @Size(max = 50, message = "SKU must not exceed 50 characters")
    private String sku;

    @Size(max = 1000, message = "Description must not exceed 1000 characters")
    private String description;

    @NotBlank(message = "Brand is required")
    @Size(max = 50, message = "Brand must not exceed 50 characters")
    private String brand;

    @NotBlank(message = "Model is required")
    @Size(max = 100, message = "Model must not exceed 100 characters")
    private String model;

    // Thông tin giá cả
    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Price must be greater than 0")
    @Digits(integer = 10, fraction = 2, message = "Price format is invalid")
    private BigDecimal price;

    @NotNull(message = "Cost is required")
    @DecimalMin(value = "0.0", inclusive = false, message = "Cost must be greater than 0")
    @Digits(integer = 10, fraction = 2, message = "Cost format is invalid")
    private BigDecimal cost;

    @DecimalMin(value = "0.0", message = "Original price must be at least 0")
    @Digits(integer = 10, fraction = 2, message = "Original price format is invalid")
    private BigDecimal originalPrice;

    @Min(value = -100, message = "Discount percent must be at least -100")
    @Min(value = 100, message = "Discount percent must not exceed 100")
    private Integer discountPercent;

    // Thông tin kho hàng
    @NotNull(message = "Stock quantity is required")
    @Min(value = 0, message = "Stock quantity must be non-negative")
    private Integer stockQuantity;

    @Min(value = 0, message = "Min stock level must be non-negative")
    private Integer minStockLevel;

    @NotNull(message = "Category is required")
    private Product.ProductCategory category;

    // Thông tin kỹ thuật cơ bản
    @Size(max = 50, message = "Color must not exceed 50 characters")
    private String color;

    @Size(max = 50, message = "Storage must not exceed 50 characters")
    private String storage;

    @Size(max = 50, message = "Operating system must not exceed 50 characters")
    private String operatingSystem;

    @Size(max = 50, message = "Screen size must not exceed 50 characters")
    private String screenSize;

    @Size(max = 200, message = "Camera must not exceed 200 characters")
    private String camera;

    @Size(max = 100, message = "Front camera must not exceed 100 characters")
    private String frontCamera;

    @Size(max = 100, message = "Back camera must not exceed 100 characters")
    private String backCamera;

    @Size(max = 100, message = "Battery must not exceed 100 characters")
    private String battery;

    @Size(max = 100, message = "Warranty must not exceed 100 characters")
    private String warranty;

    // IMEI cho điện thoại
    @Size(max = 15, message = "IMEI must not exceed 15 characters")
    private String imei;

    // Thông tin kỹ thuật chi tiết
    @Size(max = 100, message = "Chip must not exceed 100 characters")
    private String chip;

    @Size(max = 20, message = "RAM must not exceed 20 characters")
    private String ram;

    @Size(max = 100, message = "Screen type must not exceed 100 characters")
    private String screenType;

    @Size(max = 100, message = "Battery capacity must not exceed 100 characters")
    private String batteryCapacity;

    @Size(max = 20, message = "Charging speed must not exceed 20 characters")
    private String chargingSpeed;

    // Thông tin bán hàng và đánh giá
    @Min(value = 0, message = "Sold count must be non-negative")
    private Integer soldCount;

    @DecimalMin(value = "0.0", message = "Rating must be at least 0")
    @DecimalMin(value = "5.0", message = "Rating must not exceed 5")
    @Digits(integer = 1, fraction = 1, message = "Rating format is invalid")
    private BigDecimal rating;

    @Size(max = 50, message = "Vote text must not exceed 50 characters")
    private String voteText;

    @Size(max = 100, message = "Title10 must not exceed 100 characters")
    private String title10;

    // Thông tin bổ sung từ CSV
    @Size(max = 100, message = "Utility must not exceed 100 characters")
    private String utility;

    @Size(max = 100, message = "Utility5 must not exceed 100 characters")
    private String utility5;

    @Size(max = 100, message = "Utility6 must not exceed 100 characters")
    private String utility6;

    @Size(max = 200, message = "Utility7 must not exceed 200 characters")
    private String utility7;

    @Size(max = 100, message = "Utility8 must not exceed 100 characters")
    private String utility8;

    @Size(max = 100, message = "Utility9 must not exceed 100 characters")
    private String utility9;

    // Thông tin hình ảnh và URL
    @Size(max = 500, message = "Image URL must not exceed 500 characters")
    private String imageUrl;

    @Size(max = 500, message = "Product URL must not exceed 500 characters")
    private String productUrl;
}
