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
public class RevenueStatisticsDTO {
    
    // Tổng doanh thu
    private BigDecimal totalRevenue;
    private BigDecimal totalRevenueToday;
    private BigDecimal totalRevenueThisMonth;
    private BigDecimal totalRevenueThisYear;
    
    // So sánh với kỳ trước
    private BigDecimal revenueGrowthRate;
    private BigDecimal revenueGrowthAmount;
    
    // Doanh thu theo phương thức thanh toán
    private Map<String, BigDecimal> revenueByPaymentMethod;
    
    // Doanh thu theo thương hiệu
    private List<BrandRevenueDTO> revenueByBrand;
    
    // Doanh thu theo ngày (7 ngày gần nhất)
    private List<DailyRevenueDTO> dailyRevenue;
    
    // Doanh thu theo tháng (12 tháng gần nhất)
    private List<MonthlyRevenueDTO> monthlyRevenue;
    
    // Top sản phẩm bán chạy
    private List<TopProductDTO> topSellingProducts;
    
    // Thống kê đơn hàng
    private OrderStatisticsDTO orderStatistics;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BrandRevenueDTO {
        private Long brandId;
        private String brandName;
        private BigDecimal revenue;
        private Long orderCount;
        private Double percentage;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DailyRevenueDTO {
        private LocalDate date;
        private BigDecimal revenue;
        private Long orderCount;
        private Long customerCount;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyRevenueDTO {
        private String month; // Format: "2024-01"
        private BigDecimal revenue;
        private Long orderCount;
        private Long customerCount;
        private BigDecimal growthRate;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopProductDTO {
        private Long productId;
        private String productName;
        private String brandName;
        private Long quantitySold;
        private BigDecimal revenue;
        private BigDecimal averagePrice;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderStatisticsDTO {
        private Long totalOrders;
        private Long completedOrders;
        private Long pendingOrders;
        private Long cancelledOrders;
        private BigDecimal averageOrderValue;
        private BigDecimal totalOrderValue;
        private Double completionRate;
        private Double cancellationRate;
    }
}

