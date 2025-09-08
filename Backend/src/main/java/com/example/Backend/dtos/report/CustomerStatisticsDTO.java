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
public class CustomerStatisticsDTO {
    
    // Tổng quan khách hàng
    private Long totalCustomers;
    private Long activeCustomers;
    private Long newCustomersToday;
    private Long newCustomersThisMonth;
    private Long newCustomersThisYear;
    
    // Tăng trưởng khách hàng
    private Double customerGrowthRate;
    private Long customerGrowthAmount;
    
    // Phân bố khách hàng theo cấp độ
    private Map<String, Long> customersByTier;
    
    // Khách hàng theo tháng (12 tháng gần nhất)
    private List<MonthlyCustomerDTO> monthlyCustomerGrowth;
    
    // Top khách hàng mua nhiều nhất
    private List<TopCustomerDTO> topCustomers;
    
    // Thống kê khách hàng mới
    private List<DailyCustomerDTO> dailyNewCustomers;
    
    // Thống kê khách hàng theo khu vực (nếu có)
    private Map<String, Long> customersByRegion;
    
    // Thống kê khách hàng theo độ tuổi
    private Map<String, Long> customersByAgeGroup;
    
    // Thống kê tương tác khách hàng
    private CustomerInteractionStatsDTO interactionStats;
    
    // Thống kê chương trình khách hàng thân thiết
    private LoyaltyStatsDTO loyaltyStats;
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MonthlyCustomerDTO {
        private String month; // Format: "2024-01"
        private Long newCustomers;
        private Long totalCustomers;
        private Double growthRate;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopCustomerDTO {
        private Long customerId;
        private String customerName;
        private String phone;
        private String email;
        private String tier;
        private Long totalOrders;
        private BigDecimal totalSpent;
        private BigDecimal averageOrderValue;
        private LocalDate lastOrderDate;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DailyCustomerDTO {
        private LocalDate date;
        private Long newCustomers;
        private Long totalCustomers;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CustomerInteractionStatsDTO {
        private Long totalInteractions;
        private Long interactionsToday;
        private Long interactionsThisMonth;
        private Map<String, Long> interactionsByType;
        private Long averageInteractionsPerCustomer;
        private Long customersWithInteractions;
    }
    
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LoyaltyStatsDTO {
        private Long totalLoyaltyMembers;
        private Long activeLoyaltyMembers;
        private BigDecimal totalPointsEarned;
        private BigDecimal totalPointsRedeemed;
        private BigDecimal currentPointsBalance;
        private Map<String, Long> membersByTier;
        private Long pointsEarnedThisMonth;
        private Long pointsRedeemedThisMonth;
    }
}

