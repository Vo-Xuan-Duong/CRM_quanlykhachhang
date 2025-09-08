package com.example.Backend.dtos.report;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProductStatisticsDTO {
    
    // Tổng quan sản phẩm
    private Long totalProducts;
    private Long activeProducts;
    private Long totalSKUs;
    private Long activeSKUs;
    private Long totalBrands;
    private Long activeBrands;
    
    // Thống kê tồn kho
    private InventoryStatsDTO inventoryStats;
    
    // Top sản phẩm bán chạy
    private List<TopSellingProductDTO> topSellingProducts;
    
    // Sản phẩm ít bán nhất
    private List<LowSellingProductDTO> lowSellingProducts;
    
    // Thống kê theo thương hiệu
    private List<BrandProductStatsDTO> brandStats;
    
    // Thống kê theo danh mục
    private List<CategoryStatsDTO> categoryStats;
    
    // Thống kê giá cả
    private PriceStatsDTO priceStats;
    
    // Thống kê sản phẩm mới
    private List<NewProductDTO> newProducts;
    
    // Thống kê sản phẩm sắp hết hàng
    private List<LowStockProductDTO> lowStockProducts;
    
    // Thống kê sản phẩm hết hàng
    private List<OutOfStockProductDTO> outOfStockProducts;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class InventoryStatsDTO {
        private Long totalStockItems;
        private Long inStockItems;
        private Long lowStockItems;
        private Long outOfStockItems;
        private BigDecimal totalInventoryValue;
        private BigDecimal averageInventoryValue;
        private Long totalUnitsInStock;
        private Long totalUnitsSold;
        private Double stockTurnoverRate;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopSellingProductDTO {
        private Long productId;
        private String productName;
        private String brandName;
        private String category;
        private Long quantitySold;
        private BigDecimal revenue;
        private BigDecimal averagePrice;
        private Long orderCount;
        private Double marketShare;
        private LocalDate lastSoldDate;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LowSellingProductDTO {
        private Long productId;
        private String productName;
        private String brandName;
        private String category;
        private Long quantitySold;
        private BigDecimal revenue;
        private Long daysSinceLastSale;
        private Long currentStock;
        private BigDecimal stockValue;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BrandProductStatsDTO {
        private Long brandId;
        private String brandName;
        private Long productCount;
        private Long skuCount;
        private Long totalSold;
        private BigDecimal totalRevenue;
        private BigDecimal averagePrice;
        private Double marketShare;
        private Long activeProducts;
        private Long inactiveProducts;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryStatsDTO {
        private String category;
        private Long productCount;
        private Long skuCount;
        private Long totalSold;
        private BigDecimal totalRevenue;
        private BigDecimal averagePrice;
        private Double marketShare;
        private Long activeProducts;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PriceStatsDTO {
        private BigDecimal highestPrice;
        private BigDecimal lowestPrice;
        private BigDecimal averagePrice;
        private BigDecimal medianPrice;
        private Map<String, Long> productsByPriceRange;
        private BigDecimal totalValue;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class NewProductDTO {
        private Long productId;
        private String productName;
        private String brandName;
        private String category;
        private LocalDate createdDate;
        private Long quantitySold;
        private BigDecimal revenue;
        private Long currentStock;
        private String status;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LowStockProductDTO {
        private Long productId;
        private String productName;
        private String brandName;
        private String skuCode;
        private Long currentStock;
        private Long minimumStock;
        private Long reorderLevel;
        private BigDecimal unitPrice;
        private BigDecimal stockValue;
        private Long daysUntilOutOfStock;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OutOfStockProductDTO {
        private Long productId;
        private String productName;
        private String brandName;
        private String skuCode;
        private Long daysOutOfStock;
        private BigDecimal unitPrice;
        private Long lastSoldQuantity;
        private LocalDate lastSoldDate;
        private String status;
    }
}

