package com.example.Backend.dtos.report;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStatsDTO {

    // Tổng quan chung
    private GeneralStatsDTO generalStats;

    // Thống kê doanh thu
    private RevenueOverviewDTO revenueOverview;

    // Thống kê khách hàng
    private CustomerOverviewDTO customerOverview;

    // Thống kê sản phẩm
    private ProductOverviewDTO productOverview;

    // Thống kê đơn hàng
    private OrderOverviewDTO orderOverview;

    // Biểu đồ doanh thu theo thời gian
    private List<ChartDataDTO> revenueChart;

    // Biểu đồ khách hàng mới theo thời gian
    private List<ChartDataDTO> customerChart;

    // Top 5 sản phẩm bán chạy
    private List<TopProductSummaryDTO> topProducts;

    // Top 5 khách hàng mua nhiều nhất
    private List<TopCustomerSummaryDTO> topCustomers;

    // Thống kê theo thương hiệu
    private List<BrandSummaryDTO> brandSummary;

    // Cảnh báo và thông báo
    private List<AlertDTO> alerts;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GeneralStatsDTO {
        private Long totalOrders;
        private Long totalCustomers;
        private Long totalProducts;
        private Long totalRevenue;
        private Long totalInventoryValue;
        private Double growthRate;
        private String period;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RevenueOverviewDTO {
        private BigDecimal todayRevenue;
        private BigDecimal thisMonthRevenue;
        private BigDecimal thisYearRevenue;
        private BigDecimal totalRevenue;
        private Double revenueGrowthRate;
        private BigDecimal averageOrderValue;
        private Long totalOrders;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CustomerOverviewDTO {
        private Long totalCustomers;
        private Long newCustomersToday;
        private Long newCustomersThisMonth;
        private Long activeCustomers;
        private Double customerGrowthRate;
        private Long averageOrdersPerCustomer;
        private BigDecimal averageCustomerValue;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProductOverviewDTO {
        private Long totalProducts;
        private Long activeProducts;
        private Long totalSKUs;
        private Long lowStockProducts;
        private Long outOfStockProducts;
        private Long newProductsThisMonth;
        private Double stockTurnoverRate;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OrderOverviewDTO {
        private Long totalOrders;
        private Long completedOrders;
        private Long pendingOrders;
        private Long cancelledOrders;
        private Double completionRate;
        private Double cancellationRate;
        private BigDecimal totalOrderValue;
        private BigDecimal averageOrderValue;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ChartDataDTO {
        private String label; // Date or period
        private BigDecimal value; // Revenue or count
        private String type; // "revenue", "customers", "orders"
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopProductSummaryDTO {
        private Long productId;
        private String productName;
        private String brandName;
        private Long quantitySold;
        private BigDecimal revenue;
        private Double marketShare;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopCustomerSummaryDTO {
        private Long customerId;
        private String customerName;
        private Long totalOrders;
        private BigDecimal totalSpent;
        private String tier;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BrandSummaryDTO {
        private Long brandId;
        private String brandName;
        private Long productCount;
        private Long totalSold;
        private BigDecimal totalRevenue;
        private Double marketShare;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AlertDTO {
        private String type; // "warning", "info", "error", "success"
        private String title;
        private String message;
        private String action;
        private LocalDate createdAt;
        private Boolean isRead;
    }
}