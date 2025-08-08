package com.example.Backend.models;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "products")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Thông tin cơ bản
    @Column(nullable = false, length = 200)
    private String name;

    @Column(nullable = false, unique = true, length = 50)
    private String sku;

    // IMEI cho điện thoại
    @Column(length = 15)
    private String imei;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, length = 50)
    private String brand;

    @Column(nullable = false, length = 100)
    private String model;

    // Thông tin giá cả
    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal cost;

    @Column(precision = 12, scale = 2)
    private BigDecimal originalPrice;

    @Column(precision = 3, scale = 0)
    private Integer discountPercent;

    // Thông tin kho hàng
    @Column(nullable = false)
    private Integer stockQuantity;

    @Column
    private Integer minStockLevel;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ProductStatus status = ProductStatus.ACTIVE;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ProductCategory category = ProductCategory.SMARTPHONE;

    // Thông tin kỹ thuật cơ bản
    @Column(length = 50)
    private String color;

    @Column(length = 50)
    private String storage;

    @Column(length = 50)
    private String operatingSystem;

    @Column(length = 50)
    private String screenSize;

    @Column(length = 200)
    private String camera;

    @Column(length = 100)
    private String frontCamera;

    @Column(length = 100)
    private String backCamera;

    @Column(length = 100)
    private String battery;

    @Column(length = 100)
    private String warranty;

    

    // Thông tin kỹ thuật chi tiết
    @Column(length = 100)
    private String chip;

    @Column(length = 20)
    private String ram;

    @Column(length = 100)
    private String screenType;

    @Column(length = 100)
    private String batteryCapacity;

    @Column(length = 20)
    private String chargingSpeed;

    // Thông tin bán hàng và đánh giá
    @Column
    private Integer soldCount;

    @Column(precision = 2, scale = 1)
    private BigDecimal rating;

    @Column(length = 50)
    private String voteText;

    @Column(length = 100)
    private String title10;

    // Thông tin bổ sung từ CSV
    @Column(length = 100)
    private String utility;

    @Column(length = 100)
    private String utility5;

    @Column(length = 100)
    private String utility6;

    @Column(length = 200)
    private String utility7;

    @Column(length = 100)
    private String utility8;

    @Column(length = 100)
    private String utility9;

    // Thông tin hình ảnh và URL
    @Column(length = 500)
    private String imageUrl;

    @Column(length = 500)
    private String productUrl;

    // Relationships
    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<OrderItem> orderItems;

    // Timestamps
    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;

    public enum ProductStatus {
        ACTIVE, INACTIVE, DISCONTINUED, OUT_OF_STOCK
    }

    public enum ProductCategory {
        SMARTPHONE, TABLET, ACCESSORY, CASE, CHARGER, HEADPHONE, SMARTWATCH
    }

    // ========== HELPER METHODS ==========

    // Kiểm tra trạng thái kho hàng
    public boolean isInStock() {
        return stockQuantity > 0;
    }

    public boolean isLowStock() {
        return minStockLevel != null && stockQuantity <= minStockLevel;
    }

    public boolean isOutOfStock() {
        return stockQuantity == 0;
    }

    // Tính toán lợi nhuận
    public BigDecimal getProfit() {
        return price.subtract(cost);
    }

    public BigDecimal getProfitMargin() {
        if (price.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }
        return getProfit().divide(price, 4, BigDecimal.ROUND_HALF_UP).multiply(BigDecimal.valueOf(100));
    }

    // Kiểm tra IMEI
    public boolean isValidIMEI() {
        if (imei == null || imei.length() != 15) {
            return false;
        }
        
        for (char c : imei.toCharArray()) {
            if (!Character.isDigit(c)) {
                return false;
            }
        }
        
        return true;
    }

    // Tính toán giảm giá
    public BigDecimal getDiscountAmount() {
        if (originalPrice != null && price != null) {
            return originalPrice.subtract(price);
        }
        return BigDecimal.ZERO;
    }

    public boolean hasDiscount() {
        return originalPrice != null && originalPrice.compareTo(price) > 0;
    }

    // Format giá tiền
    public String getFormattedPrice() {
        return String.format("%,.0f₫", price);
    }

    public String getFormattedOriginalPrice() {
        if (originalPrice != null) {
            return String.format("%,.0f₫", originalPrice);
        }
        return null;
    }

    public String getFormattedDiscountAmount() {
        BigDecimal discount = getDiscountAmount();
        if (discount.compareTo(BigDecimal.ZERO) > 0) {
            return String.format("%,.0f₫", discount);
        }
        return "0₫";
    }

    // Lấy thông tin chi tiết từ utility fields
    public String getCameraInfo() {
        return utility7 != null ? utility7 : camera;
    }

    public String getFrontCameraInfo() {
        return frontCamera != null ? frontCamera : utility8;
    }

    public String getBackCameraInfo() {
        return backCamera != null ? backCamera : (utility7 != null ? utility7 : camera);
    }

    public String getBatteryInfo() {
        return utility9 != null ? utility9 : battery;
    }

    public String getRamInfo() {
        return utility5 != null ? utility5 : ram;
    }

    public String getStorageInfo() {
        return utility6 != null ? utility6 : storage;
    }

    public String getUtilityInfo() {
        return utility;
    }

    public String getSalesInfo() {
        return title10;
    }

    public String getRatingText() {
        return voteText;
    }

    // Kiểm tra sản phẩm mới
    public boolean isNewProduct() {
        if (createdAt == null) return false;
        return createdAt.isAfter(LocalDateTime.now().minusDays(30));
    }

    // Kiểm tra sản phẩm hot
    public boolean isHotProduct() {
        return soldCount != null && soldCount > 1000;
    }

    // Lấy thông tin đầy đủ sản phẩm
    public String getFullProductInfo() {
        StringBuilder info = new StringBuilder();
        info.append(name).append(" - ").append(brand).append(" ").append(model);
        
        if (storage != null) {
            info.append(" ").append(storage);
        }
        
        if (color != null) {
            info.append(" ").append(color);
        }
        
        return info.toString();
    }

    // Lấy thông tin giá đầy đủ
    public String getPriceInfo() {
        if (hasDiscount()) {
            return String.format("%s (Giảm %d%%)", getFormattedPrice(), discountPercent);
        }
        return getFormattedPrice();
    }

    // Lấy thông tin kho hàng
    public String getStockInfo() {
        if (isOutOfStock()) {
            return "Hết hàng";
        } else if (isLowStock()) {
            return String.format("Còn %d sản phẩm", stockQuantity);
        } else {
            return "Còn hàng";
        }
    }
}
