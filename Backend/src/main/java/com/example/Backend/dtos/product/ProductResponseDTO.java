package com.example.Backend.dtos.product;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.example.Backend.models.Product;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductResponseDTO {
    // Thông tin cơ bản
    private Long id;
    private String name;
    private String sku;
    private String description;
    private String brand;
    private String model;
    
    // Thông tin giá cả
    private BigDecimal price;
    private BigDecimal cost;
    private BigDecimal originalPrice;
    private Integer discountPercent;
    
    // Thông tin kho hàng
    private Integer stockQuantity;
    private Integer minStockLevel;
    private Product.ProductStatus status;
    private Product.ProductCategory category;
    
    // Thông tin kỹ thuật cơ bản
    private String color;
    private String storage;
    private String operatingSystem;
    private String screenSize;
    private String camera;
    private String frontCamera;
    private String backCamera;
    private String battery;
    private String warranty;
    
    // IMEI cho điện thoại
    private String imei;
    
    // Thông tin kỹ thuật chi tiết
    private String chip;
    private String ram;
    private String screenType;
    private String batteryCapacity;
    private String chargingSpeed;
    
    // Thông tin bán hàng và đánh giá
    private Integer soldCount;
    private BigDecimal rating;
    private String voteText;
    private String title10;
    
    // Thông tin bổ sung từ CSV
    private String utility;
    private String utility5;
    private String utility6;
    private String utility7;
    private String utility8;
    private String utility9;
    
    // Thông tin hình ảnh và URL
    private String imageUrl;
    private String productUrl;
    
    // Timestamps
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Computed fields
    private Boolean isLowStock;
    private Boolean isNewProduct;
    private Boolean isHotProduct;
    private Boolean hasDiscount;
    private BigDecimal discountAmount;
    private BigDecimal profit;
    private BigDecimal profitMargin;
    private String formattedPrice;
    private String formattedOriginalPrice;
    private String formattedDiscountAmount;
    private String priceInfo;
    private String stockInfo;
    private String fullProductInfo;

    // ========== COMPUTED FIELDS ==========

    public Boolean getIsLowStock() {
        if (minStockLevel != null && stockQuantity != null) {
            return stockQuantity <= minStockLevel;
        }
        return false;
    }

    public Boolean getIsNewProduct() {
        if (createdAt == null) return false;
        return createdAt.isAfter(LocalDateTime.now().minusDays(30));
    }

    public Boolean getIsHotProduct() {
        return soldCount != null && soldCount > 1000;
    }

    public Boolean getHasDiscount() {
        return originalPrice != null && originalPrice.compareTo(price) > 0;
    }

    public BigDecimal getDiscountAmount() {
        if (originalPrice != null && price != null) {
            return originalPrice.subtract(price);
        }
        return BigDecimal.ZERO;
    }

    public BigDecimal getProfit() {
        if (price != null && cost != null) {
            return price.subtract(cost);
        }
        return BigDecimal.ZERO;
    }

    public BigDecimal getProfitMargin() {
        if (price != null && price.compareTo(BigDecimal.ZERO) > 0) {
            return getProfit().divide(price, 4, BigDecimal.ROUND_HALF_UP).multiply(BigDecimal.valueOf(100));
        }
        return BigDecimal.ZERO;
    }

    // Format giá tiền
    public String getFormattedPrice() {
        if (price != null) {
            return String.format("%,.0f₫", price);
        }
        return "0₫";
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

    public String getPriceInfo() {
        if (getHasDiscount()) {
            return String.format("%s (Giảm %d%%)", getFormattedPrice(), discountPercent);
        }
        return getFormattedPrice();
    }

    public String getStockInfo() {
        if (stockQuantity == null) return "Không xác định";
        if (stockQuantity == 0) {
            return "Hết hàng";
        } else if (getIsLowStock()) {
            return String.format("Còn %d sản phẩm", stockQuantity);
        } else {
            return "Còn hàng";
        }
    }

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

    // ========== HELPER METHODS ==========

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

    // Kiểm tra IMEI hợp lệ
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

    // Lấy thông tin đánh giá
    public String getRatingDisplay() {
        if (rating != null) {
            return String.format("%.1f/5.0", rating);
        }
        return "Chưa có đánh giá";
    }

    // Lấy thông tin bán hàng
    public String getSoldCountDisplay() {
        if (soldCount != null) {
            if (soldCount >= 1000000) {
                return String.format("%.1fM", soldCount / 1000000.0);
            } else if (soldCount >= 1000) {
                return String.format("%.1fk", soldCount / 1000.0);
            } else {
                return soldCount.toString();
            }
        }
        return "0";
    }
}
