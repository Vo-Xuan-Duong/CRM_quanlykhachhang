package com.example.Backend.services;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.example.Backend.dtos.report.CustomerStatisticsDTO;
import com.example.Backend.dtos.report.DashboardStatsDTO;
import com.example.Backend.dtos.report.ProductStatisticsDTO;
import com.example.Backend.dtos.report.RevenueStatisticsDTO;
import com.example.Backend.models.Customer;
import com.example.Backend.models.Payment;
import com.example.Backend.repositorys.BrandRepository;
import com.example.Backend.repositorys.CustomerRepository;
import com.example.Backend.repositorys.InteractionRepository;
import com.example.Backend.repositorys.LoyaltyTransactionRepository;
import com.example.Backend.repositorys.PaymentRepository;
import com.example.Backend.repositorys.ProductModelRepository;
import com.example.Backend.repositorys.SKURepository;
import com.example.Backend.repositorys.SalesOrderRepository;
import com.example.Backend.repositorys.StockItemRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class StatisticsService {

    private final SalesOrderRepository salesOrderRepository;
    private final CustomerRepository customerRepository;
    private final ProductModelRepository productModelRepository;
    private final SKURepository skuRepository;
    private final BrandRepository brandRepository;
    private final StockItemRepository stockItemRepository;
    private final PaymentRepository paymentRepository;
    private final InteractionRepository interactionRepository;
    private final LoyaltyTransactionRepository loyaltyTransactionRepository;

    // ==================== DASHBOARD STATISTICS ====================

    public DashboardStatsDTO getDashboardStats() {
        log.info("Getting dashboard statistics");
        
        LocalDate today = LocalDate.now();
        LocalDate startOfMonth = today.withDayOfMonth(1);
        LocalDate startOfYear = today.withYear(today.getYear()).withDayOfYear(1);
        
        // General Stats
        DashboardStatsDTO.GeneralStatsDTO generalStats = DashboardStatsDTO.GeneralStatsDTO.builder()
                .totalOrders(salesOrderRepository.count())
                .totalCustomers(customerRepository.count())
                .totalProducts(productModelRepository.count())
                .totalRevenue(getTotalRevenue().longValue())
                .totalInventoryValue(getTotalInventoryValue().longValue())
                .growthRate(calculateGrowthRate())
                .period("This Month")
                .build();

        // Revenue Overview
        DashboardStatsDTO.RevenueOverviewDTO revenueOverview = getRevenueOverview(today, startOfMonth, startOfYear);
        
        // Customer Overview
        DashboardStatsDTO.CustomerOverviewDTO customerOverview = getCustomerOverview(today, startOfMonth);
        
        // Product Overview
        DashboardStatsDTO.ProductOverviewDTO productOverview = getProductOverview();
        
        // Order Overview
        DashboardStatsDTO.OrderOverviewDTO orderOverview = getOrderOverview();
        
        // Charts
        List<DashboardStatsDTO.ChartDataDTO> revenueChart = getRevenueChart(30);
        List<DashboardStatsDTO.ChartDataDTO> customerChart = getCustomerChart(30);
        
        // Top Lists
        List<DashboardStatsDTO.TopProductSummaryDTO> topProducts = getTopProductsSummary(5);
        List<DashboardStatsDTO.TopCustomerSummaryDTO> topCustomers = getTopCustomersSummary(5);
        List<DashboardStatsDTO.BrandSummaryDTO> brandSummary = getBrandSummary();
        
        // Alerts
        List<DashboardStatsDTO.AlertDTO> alerts = getAlerts();

        return DashboardStatsDTO.builder()
                .generalStats(generalStats)
                .revenueOverview(revenueOverview)
                .customerOverview(customerOverview)
                .productOverview(productOverview)
                .orderOverview(orderOverview)
                .revenueChart(revenueChart)
                .customerChart(customerChart)
                .topProducts(topProducts)
                .topCustomers(topCustomers)
                .brandSummary(brandSummary)
                .alerts(alerts)
                .build();
    }

    // ==================== REVENUE STATISTICS ====================

    public RevenueStatisticsDTO getRevenueStatistics() {
        log.info("Getting revenue statistics");
        
        LocalDate today = LocalDate.now();
        LocalDate startOfMonth = today.withDayOfMonth(1);
        LocalDate startOfYear = today.withYear(today.getYear()).withDayOfYear(1);
        
        // Basic revenue data
        BigDecimal totalRevenue = getTotalRevenue();
        BigDecimal todayRevenue = getRevenueForDate(today);
        BigDecimal monthRevenue = getRevenueForDateRange(startOfMonth, today);
        BigDecimal yearRevenue = getRevenueForDateRange(startOfYear, today);
        
        // Growth calculations
        BigDecimal previousMonthRevenue = getRevenueForDateRange(
                startOfMonth.minusMonths(1), 
                startOfMonth.minusDays(1)
        );
        BigDecimal revenueGrowthAmount = monthRevenue.subtract(previousMonthRevenue);
        BigDecimal revenueGrowthRate = previousMonthRevenue.compareTo(BigDecimal.ZERO) > 0 
                ? revenueGrowthAmount.divide(previousMonthRevenue, 4, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        // Revenue by payment method
        Map<String, BigDecimal> revenueByPaymentMethod = getRevenueByPaymentMethod();
        
        // Revenue by brand
        List<RevenueStatisticsDTO.BrandRevenueDTO> revenueByBrand = getRevenueByBrand();
        
        // Daily revenue (last 7 days)
        List<RevenueStatisticsDTO.DailyRevenueDTO> dailyRevenue = getDailyRevenue(7);
        
        // Monthly revenue (last 12 months)
        List<RevenueStatisticsDTO.MonthlyRevenueDTO> monthlyRevenue = getMonthlyRevenue(12);
        
        // Top selling products
        List<RevenueStatisticsDTO.TopProductDTO> topSellingProducts = getTopSellingProducts(10);
        
        // Order statistics
        RevenueStatisticsDTO.OrderStatisticsDTO orderStatistics = getOrderStatistics();

        return RevenueStatisticsDTO.builder()
                .totalRevenue(totalRevenue)
                .totalRevenueToday(todayRevenue)
                .totalRevenueThisMonth(monthRevenue)
                .totalRevenueThisYear(yearRevenue)
                .revenueGrowthRate(revenueGrowthRate)
                .revenueGrowthAmount(revenueGrowthAmount)
                .revenueByPaymentMethod(revenueByPaymentMethod)
                .revenueByBrand(revenueByBrand)
                .dailyRevenue(dailyRevenue)
                .monthlyRevenue(monthlyRevenue)
                .topSellingProducts(topSellingProducts)
                .orderStatistics(orderStatistics)
                .build();
    }

    // ==================== CUSTOMER STATISTICS ====================

    public CustomerStatisticsDTO getCustomerStatistics() {
        log.info("Getting customer statistics");
        
        LocalDate today = LocalDate.now();
        LocalDate startOfMonth = today.withDayOfMonth(1);
        LocalDate startOfYear = today.withYear(today.getYear()).withDayOfYear(1);
        
        // Basic customer data
        Long totalCustomers = customerRepository.count();
        Long activeCustomers = customerRepository.countByIsActiveTrue();
        Long newCustomersToday = customerRepository.countByCreatedAtAfter(today.atStartOfDay());
        Long newCustomersThisMonth = customerRepository.countByCreatedAtAfter(startOfMonth.atStartOfDay());
        Long newCustomersThisYear = customerRepository.countByCreatedAtAfter(startOfYear.atStartOfDay());
        
        // Growth calculations
        Long previousMonthCustomers = customerRepository.countByCreatedAtBetween(
                startOfMonth.minusMonths(1).atStartOfDay(),
                startOfMonth.atStartOfDay()
        );
        Long customerGrowthAmount = newCustomersThisMonth - previousMonthCustomers;
        Double customerGrowthRate = previousMonthCustomers > 0 
                ? (double) customerGrowthAmount / previousMonthCustomers * 100
                : 0.0;

        // Customer distribution
        Map<String, Long> customersByTier = getCustomersByTier();
        List<CustomerStatisticsDTO.MonthlyCustomerDTO> monthlyCustomerGrowth = getMonthlyCustomerGrowth(12);
        List<CustomerStatisticsDTO.TopCustomerDTO> topCustomers = getTopCustomers(10);
        List<CustomerStatisticsDTO.DailyCustomerDTO> dailyNewCustomers = getDailyNewCustomers(30);
        
        // Interaction stats
        CustomerStatisticsDTO.CustomerInteractionStatsDTO interactionStats = getCustomerInteractionStats();
        
        // Loyalty stats
        CustomerStatisticsDTO.LoyaltyStatsDTO loyaltyStats = getLoyaltyStats();

        return CustomerStatisticsDTO.builder()
                .totalCustomers(totalCustomers)
                .activeCustomers(activeCustomers)
                .newCustomersToday(newCustomersToday)
                .newCustomersThisMonth(newCustomersThisMonth)
                .newCustomersThisYear(newCustomersThisYear)
                .customerGrowthRate(customerGrowthRate)
                .customerGrowthAmount(customerGrowthAmount)
                .customersByTier(customersByTier)
                .monthlyCustomerGrowth(monthlyCustomerGrowth)
                .topCustomers(topCustomers)
                .dailyNewCustomers(dailyNewCustomers)
                .interactionStats(interactionStats)
                .loyaltyStats(loyaltyStats)
                .build();
    }

    // ==================== PRODUCT STATISTICS ====================

    public ProductStatisticsDTO getProductStatistics() {
        log.info("Getting product statistics");
        
        // Basic product data
        Long totalProducts = productModelRepository.count();
        Long activeProducts = productModelRepository.countByIsActiveTrue();
        Long totalSKUs = skuRepository.count();
        Long activeSKUs = skuRepository.countByIsActiveTrue();
        Long totalBrands = brandRepository.count();
        Long activeBrands = brandRepository.countByIsActiveTrue();
        
        // Inventory stats
//        ProductStatisticsDTO.InventoryStatsDTO inventoryStats = getInventoryStats();
        
        // Product performance
        List<ProductStatisticsDTO.TopSellingProductDTO> topSellingProducts = getTopSellingProductsDetailed(10);
        List<ProductStatisticsDTO.LowSellingProductDTO> lowSellingProducts = getLowSellingProducts(10);
        
        // Brand and category stats
        List<ProductStatisticsDTO.BrandProductStatsDTO> brandStats = getBrandProductStats();
        List<ProductStatisticsDTO.CategoryStatsDTO> categoryStats = getCategoryStats();
        
        // Price stats
        ProductStatisticsDTO.PriceStatsDTO priceStats = getPriceStats();
        
        // New products
        List<ProductStatisticsDTO.NewProductDTO> newProducts = getNewProducts(10);
        
        // Stock alerts
        List<ProductStatisticsDTO.LowStockProductDTO> lowStockProducts = getLowStockProducts(10);
        List<ProductStatisticsDTO.OutOfStockProductDTO> outOfStockProducts = getOutOfStockProducts(10);

        return ProductStatisticsDTO.builder()
                .totalProducts(totalProducts)
                .activeProducts(activeProducts)
                .totalSKUs(totalSKUs)
                .activeSKUs(activeSKUs)
                .totalBrands(totalBrands)
                .activeBrands(activeBrands)
//                .inventoryStats(inventoryStats)
                .topSellingProducts(topSellingProducts)
                .lowSellingProducts(lowSellingProducts)
                .brandStats(brandStats)
                .categoryStats(categoryStats)
                .priceStats(priceStats)
                .newProducts(newProducts)
                .lowStockProducts(lowStockProducts)
                .outOfStockProducts(outOfStockProducts)
                .build();
    }

    // ==================== HELPER METHODS ====================

    private BigDecimal getTotalRevenue() {
        // Implementation to get total revenue from payments
        return paymentRepository.sumTotalAmount() != null ? paymentRepository.sumTotalAmount() : BigDecimal.ZERO;
    }

    private BigDecimal getTotalInventoryValue() {
        // Implementation to get total inventory value
        return stockItemRepository.sumTotalValue() != null ? stockItemRepository.sumTotalValue() : BigDecimal.ZERO;
    }

    private Double calculateGrowthRate() {
        LocalDate today = LocalDate.now();
        LocalDate startOfMonth = today.withDayOfMonth(1);
        LocalDate startOfPreviousMonth = startOfMonth.minusMonths(1);
        LocalDate endOfPreviousMonth = startOfMonth.minusDays(1);
        
        BigDecimal currentMonthRevenue = getRevenueForDateRange(startOfMonth, today);
        BigDecimal previousMonthRevenue = getRevenueForDateRange(startOfPreviousMonth, endOfPreviousMonth);
        
        if (previousMonthRevenue.compareTo(BigDecimal.ZERO) > 0) {
            BigDecimal growthAmount = currentMonthRevenue.subtract(previousMonthRevenue);
            return growthAmount.divide(previousMonthRevenue, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100)).doubleValue();
        }
        
        return 0.0;
    }

    private DashboardStatsDTO.RevenueOverviewDTO getRevenueOverview(LocalDate today, LocalDate startOfMonth, LocalDate startOfYear) {
        BigDecimal averageOrderValue = salesOrderRepository.getAverageOrderValue() != null 
                ? salesOrderRepository.getAverageOrderValue() : BigDecimal.ZERO;
        
        return DashboardStatsDTO.RevenueOverviewDTO.builder()
                .todayRevenue(getRevenueForDate(today))
                .thisMonthRevenue(getRevenueForDateRange(startOfMonth, today))
                .thisYearRevenue(getRevenueForDateRange(startOfYear, today))
                .totalRevenue(getTotalRevenue())
                .revenueGrowthRate(calculateGrowthRate())
                .averageOrderValue(averageOrderValue)
                .totalOrders(salesOrderRepository.count())
                .build();
    }

    private DashboardStatsDTO.CustomerOverviewDTO getCustomerOverview(LocalDate today, LocalDate startOfMonth) {
        Long totalCustomers = customerRepository.count();
        Long newCustomersThisMonth = customerRepository.countByCreatedAtAfter(startOfMonth.atStartOfDay());
        
        // Calculate customer growth rate
        LocalDate startOfPreviousMonth = startOfMonth.minusMonths(1);
        Long previousMonthCustomers = customerRepository.countByCreatedAtBetween(
                startOfPreviousMonth.atStartOfDay(),
                startOfMonth.atStartOfDay()
        );
        Double customerGrowthRate = previousMonthCustomers > 0 
                ? (double) (newCustomersThisMonth - previousMonthCustomers) / previousMonthCustomers * 100
                : 0.0;
        
        // Calculate average orders per customer
        Long totalOrders = salesOrderRepository.count();
        Long averageOrdersPerCustomer = totalCustomers > 0 ? totalOrders / totalCustomers : 0L;
        
        // Calculate average customer value
        BigDecimal totalOrderValue = salesOrderRepository.getTotalOrderValue() != null 
                ? salesOrderRepository.getTotalOrderValue() : BigDecimal.ZERO;
        BigDecimal averageCustomerValue = totalCustomers > 0 
                ? totalOrderValue.divide(BigDecimal.valueOf(totalCustomers), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;
        
        return DashboardStatsDTO.CustomerOverviewDTO.builder()
                .totalCustomers(totalCustomers)
                .newCustomersToday(customerRepository.countByCreatedAtAfter(today.atStartOfDay()))
                .newCustomersThisMonth(newCustomersThisMonth)
                .activeCustomers(customerRepository.countByIsActiveTrue())
                .customerGrowthRate(customerGrowthRate)
                .averageOrdersPerCustomer(averageOrdersPerCustomer)
                .averageCustomerValue(averageCustomerValue)
                .build();
    }

    private DashboardStatsDTO.ProductOverviewDTO getProductOverview() {
        LocalDate startOfMonth = LocalDate.now().withDayOfMonth(1);
        
        return DashboardStatsDTO.ProductOverviewDTO.builder()
                .totalProducts(productModelRepository.count())
                .activeProducts(productModelRepository.countByIsActiveTrue())
                .totalSKUs(skuRepository.count())
                .lowStockProducts(stockItemRepository.countLowStockItems())
                .outOfStockProducts(stockItemRepository.countOutOfStockItems())
                .newProductsThisMonth(0L) // TODO: Implement new products count
                .stockTurnoverRate(0.0) // TODO: Implement stock turnover calculation
                .build();
    }

    private DashboardStatsDTO.OrderOverviewDTO getOrderOverview() {
        Long totalOrders = salesOrderRepository.count();
        Long completedOrders = salesOrderRepository.countCompletedOrders();
        Long pendingOrders = salesOrderRepository.countPendingOrders();
        Long cancelledOrders = salesOrderRepository.countCancelledOrders();
        
        BigDecimal totalOrderValue = salesOrderRepository.getTotalOrderValue() != null 
                ? salesOrderRepository.getTotalOrderValue() : BigDecimal.ZERO;
        BigDecimal averageOrderValue = salesOrderRepository.getAverageOrderValue() != null 
                ? salesOrderRepository.getAverageOrderValue() : BigDecimal.ZERO;
        
        double completionRate = totalOrders > 0 ? (double) completedOrders / totalOrders * 100 : 0.0;
        double cancellationRate = totalOrders > 0 ? (double) cancelledOrders / totalOrders * 100 : 0.0;
        
        return DashboardStatsDTO.OrderOverviewDTO.builder()
                .totalOrders(totalOrders)
                .completedOrders(completedOrders)
                .pendingOrders(pendingOrders)
                .cancelledOrders(cancelledOrders)
                .completionRate(completionRate)
                .cancellationRate(cancellationRate)
                .totalOrderValue(totalOrderValue)
                .averageOrderValue(averageOrderValue)
                .build();
    }

    // Additional helper methods would be implemented here...
    // For brevity, I'm including placeholder implementations

    private BigDecimal getRevenueForDate(LocalDate date) {
        LocalDate nextDate = date.plusDays(1);
        List<Payment> payments = paymentRepository.findByCompletedStatusAndDate(date, nextDate);
        return payments.stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal getRevenueForDateRange(LocalDate startDate, LocalDate endDate) {
        return paymentRepository.getTotalPaymentsByDateRange(
                startDate.atStartOfDay(),
                endDate.atTime(23, 59, 59)
        ) != null ? paymentRepository.getTotalPaymentsByDateRange(
                startDate.atStartOfDay(),
                endDate.atTime(23, 59, 59)
        ) : BigDecimal.ZERO;
    }

    private Map<String, BigDecimal> getRevenueByPaymentMethod() {
        Map<String, BigDecimal> revenueByMethod = new HashMap<>();
        List<Object[]> results = paymentRepository.getRevenueByPaymentMethod();
        
        for (Object[] result : results) {
            String method = (String) result[0];
            BigDecimal amount = (BigDecimal) result[1];
            revenueByMethod.put(method, amount);
        }
        
        return revenueByMethod;
    }

    private List<RevenueStatisticsDTO.BrandRevenueDTO> getRevenueByBrand() {
        List<RevenueStatisticsDTO.BrandRevenueDTO> brandRevenue = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30); // Last 30 days
        
        List<Object[]> brandData = brandRepository.getBrandSummaryByRevenue(startDate, endDate);
        
        for (Object[] data : brandData) {
            Long brandId = ((Number) data[0]).longValue();
            String brandName = (String) data[1];
            Long productCount = ((Number) data[2]).longValue();
            BigDecimal revenue = (BigDecimal) data[3];
            
            brandRevenue.add(RevenueStatisticsDTO.BrandRevenueDTO.builder()
                    .brandId(brandId)
                    .brandName(brandName)
                    .orderCount(productCount) // Using productCount as orderCount for now
                    .revenue(revenue != null ? revenue : BigDecimal.ZERO)
                    .build());
        }
        
        return brandRevenue;
    }

    private List<RevenueStatisticsDTO.DailyRevenueDTO> getDailyRevenue(int days) {
        List<RevenueStatisticsDTO.DailyRevenueDTO> dailyRevenue = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days - 1);
        
        List<Object[]> dailyStats = salesOrderRepository.getDailyOrderStats(startDate, endDate);
        
        for (Object[] stat : dailyStats) {
            LocalDateTime dateTime = (LocalDateTime) stat[0];
            LocalDate date = dateTime.toLocalDate();
            Long orderCount = ((Number) stat[1]).longValue();
            BigDecimal revenue = (BigDecimal) stat[2];
            
            dailyRevenue.add(RevenueStatisticsDTO.DailyRevenueDTO.builder()
                    .date(date)
                    .revenue(revenue != null ? revenue : BigDecimal.ZERO)
                    .orderCount(orderCount)
                    .build());
        }
        
        return dailyRevenue;
    }

    private List<RevenueStatisticsDTO.MonthlyRevenueDTO> getMonthlyRevenue(int months) {
        List<RevenueStatisticsDTO.MonthlyRevenueDTO> monthlyRevenue = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusMonths(months - 1).withDayOfMonth(1);
        
        List<Object[]> monthlyStats = salesOrderRepository.getMonthlyOrderStats(startDate, endDate);
        
        for (Object[] stat : monthlyStats) {
            Integer year = ((Number) stat[0]).intValue();
            Integer month = ((Number) stat[1]).intValue();
            Long orderCount = ((Number) stat[2]).longValue();
            BigDecimal revenue = (BigDecimal) stat[3];
            
            monthlyRevenue.add(RevenueStatisticsDTO.MonthlyRevenueDTO.builder()
                    .month(String.format("%d-%02d", year, month))
                    .revenue(revenue != null ? revenue : BigDecimal.ZERO)
                    .orderCount(orderCount)
                    .build());
        }
        
        return monthlyRevenue;
    }

    private List<RevenueStatisticsDTO.TopProductDTO> getTopSellingProducts(int limit) {
        List<RevenueStatisticsDTO.TopProductDTO> topProducts = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30); // Last 30 days
        
        List<Object[]> topProductsData = salesOrderRepository.getTopProductsByRevenue(startDate, endDate);
        
        int count = 0;
        for (Object[] data : topProductsData) {
            if (count >= limit) break;
            
            Long productId = ((Number) data[0]).longValue();
            String productName = (String) data[1];
            String brandName = (String) data[2];
            Long quantitySold = ((Number) data[3]).longValue();
            BigDecimal revenue = (BigDecimal) data[4];
            
            topProducts.add(RevenueStatisticsDTO.TopProductDTO.builder()
                    .productId(productId)
                    .productName(productName)
                    .brandName(brandName)
                    .quantitySold(quantitySold)
                    .revenue(revenue)
                    .build());
            
            count++;
        }
        
        return topProducts;
    }

    private RevenueStatisticsDTO.OrderStatisticsDTO getOrderStatistics() {
        Long totalOrders = salesOrderRepository.count();
        Long completedOrders = salesOrderRepository.countCompletedOrders();
        Long pendingOrders = salesOrderRepository.countPendingOrders();
        Long cancelledOrders = salesOrderRepository.countCancelledOrders();
        
        BigDecimal totalOrderValue = salesOrderRepository.getTotalOrderValue() != null 
                ? salesOrderRepository.getTotalOrderValue() : BigDecimal.ZERO;
        BigDecimal averageOrderValue = salesOrderRepository.getAverageOrderValue() != null 
                ? salesOrderRepository.getAverageOrderValue() : BigDecimal.ZERO;
        
        double completionRate = totalOrders > 0 ? (double) completedOrders / totalOrders * 100 : 0.0;
        double cancellationRate = totalOrders > 0 ? (double) cancelledOrders / totalOrders * 100 : 0.0;
        
        return RevenueStatisticsDTO.OrderStatisticsDTO.builder()
                .totalOrders(totalOrders)
                .completedOrders(completedOrders)
                .pendingOrders(pendingOrders)
                .cancelledOrders(cancelledOrders)
                .completionRate(completionRate)
                .cancellationRate(cancellationRate)
                .totalOrderValue(totalOrderValue)
                .averageOrderValue(averageOrderValue)
                .build();
    }

    private Map<String, Long> getCustomersByTier() {
        Map<String, Long> customersByTier = new HashMap<>();
        
        // Get counts for each tier
        customersByTier.put("REGULAR", customerRepository.countByTier(Customer.CustomerTier.REGULAR));
        customersByTier.put("VIP", customerRepository.countByTier(Customer.CustomerTier.VIP));
        customersByTier.put("POTENTIAL", customerRepository.countByTier(Customer.CustomerTier.POTENTIAL));
        
        return customersByTier;
    }

    private List<CustomerStatisticsDTO.MonthlyCustomerDTO> getMonthlyCustomerGrowth(int months) {
        List<CustomerStatisticsDTO.MonthlyCustomerDTO> monthlyGrowth = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusMonths(months - 1).withDayOfMonth(1);
        
        List<Object[]> monthlyData = customerRepository.getMonthlyCustomerGrowth(
                startDate,
                endDate
        );
        
        for (Object[] data : monthlyData) {
            Integer year = ((Number) data[0]).intValue();
            Integer month = ((Number) data[1]).intValue();
            Long customerCount = ((Number) data[2]).longValue();
            
            monthlyGrowth.add(CustomerStatisticsDTO.MonthlyCustomerDTO.builder()
                    .month(String.format("%d-%02d", year, month))
                    .newCustomers(customerCount)
                    .build());
        }
        
        return monthlyGrowth;
    }

    private List<CustomerStatisticsDTO.TopCustomerDTO> getTopCustomers(int limit) {
        List<CustomerStatisticsDTO.TopCustomerDTO> topCustomers = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30); // Last 30 days
        
        List<Object[]> topCustomersData = customerRepository.getTopCustomersByRevenue(startDate, endDate);
        
        int count = 0;
        for (Object[] data : topCustomersData) {
            if (count >= limit) break;
            
            Long customerId = ((Number) data[0]).longValue();
            String customerName = (String) data[1];
            String tier = data[2] != null ? data[2].toString() : "UNKNOWN";
            Long orderCount = ((Number) data[3]).longValue();
            BigDecimal totalSpent = (BigDecimal) data[4];
            
            topCustomers.add(CustomerStatisticsDTO.TopCustomerDTO.builder()
                    .customerId(customerId)
                    .customerName(customerName)
                    .tier(tier)
                    .totalOrders(orderCount)
                    .totalSpent(totalSpent != null ? totalSpent : BigDecimal.ZERO)
                    .build());
            
            count++;
        }
        
        return topCustomers;
    }

    private List<CustomerStatisticsDTO.DailyCustomerDTO> getDailyNewCustomers(int days) {
        List<CustomerStatisticsDTO.DailyCustomerDTO> dailyCustomers = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days - 1);
        
        List<Object[]> dailyData = customerRepository.getDailyNewCustomers(
                startDate,
                endDate
        );
        
        for (Object[] data : dailyData) {
            LocalDateTime dateTime = (LocalDateTime) data[0];
            LocalDate date = dateTime.toLocalDate();
            Long customerCount = ((Number) data[1]).longValue();
            
            dailyCustomers.add(CustomerStatisticsDTO.DailyCustomerDTO.builder()
                    .date(date)
                    .newCustomers(customerCount)
                    .build());
        }
        
        return dailyCustomers;
    }

    private CustomerStatisticsDTO.CustomerInteractionStatsDTO getCustomerInteractionStats() {
        return CustomerStatisticsDTO.CustomerInteractionStatsDTO.builder().build(); // Placeholder
    }

    private CustomerStatisticsDTO.LoyaltyStatsDTO getLoyaltyStats() {
        return CustomerStatisticsDTO.LoyaltyStatsDTO.builder().build(); // Placeholder
    }

    private ProductStatisticsDTO.InventoryStatsDTO getInventoryStats() {
        Long totalStockQuantity = stockItemRepository.getTotalStockQuantity();
        BigDecimal totalInventoryValue = stockItemRepository.sumTotalValue() != null 
                ? stockItemRepository.sumTotalValue() : BigDecimal.ZERO;
        Long lowStockCount = stockItemRepository.countLowStockItems();
        Long outOfStockCount = stockItemRepository.countOutOfStockItems();
        
        return ProductStatisticsDTO.InventoryStatsDTO.builder()
                .totalStockItems(totalStockQuantity)
                .totalInventoryValue(totalInventoryValue)
                .lowStockItems(lowStockCount)
                .outOfStockItems(outOfStockCount)
                .averageInventoryValue(totalStockQuantity > 0 
                        ? totalInventoryValue.divide(BigDecimal.valueOf(totalStockQuantity), 2, RoundingMode.HALF_UP)
                        : BigDecimal.ZERO)
                .totalUnitsInStock(totalStockQuantity)
                .build();
    }

    private List<ProductStatisticsDTO.TopSellingProductDTO> getTopSellingProductsDetailed(int limit) {
        List<ProductStatisticsDTO.TopSellingProductDTO> topProducts = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30); // Last 30 days
        
        List<Object[]> topProductsData = salesOrderRepository.getTopSellingProductsDetailed(startDate, endDate);
        
        int count = 0;
        for (Object[] data : topProductsData) {
            if (count >= limit) break;
            
            Long productId = ((Number) data[0]).longValue();
            String productName = (String) data[1];
            String brandName = (String) data[2];
            String category = data[3].toString();
            Long quantitySold = ((Number) data[4]).longValue();
            BigDecimal revenue = (BigDecimal) data[5];
            BigDecimal averagePrice = (BigDecimal) data[6];
            Long orderCount = ((Number) data[7]).longValue();
            
            topProducts.add(ProductStatisticsDTO.TopSellingProductDTO.builder()
                    .productId(productId)
                    .productName(productName)
                    .brandName(brandName)
                    .category(category)
                    .quantitySold(quantitySold)
                    .revenue(revenue)
                    .averagePrice(averagePrice)
                    .orderCount(orderCount)
                    .build());
            
            count++;
        }
        
        return topProducts;
    }

    private List<ProductStatisticsDTO.LowSellingProductDTO> getLowSellingProducts(int limit) {
        List<ProductStatisticsDTO.LowSellingProductDTO> lowSellingProducts = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30); // Last 30 days
        
        // Get all products and their sales data
        List<Object[]> allProductsData = salesOrderRepository.getTopSellingProductsDetailed(startDate, endDate);
        
        // Sort by quantity sold (ascending) to get low selling products
        allProductsData.sort((a, b) -> {
            Long quantityA = ((Number) a[4]).longValue();
            Long quantityB = ((Number) b[4]).longValue();
            return quantityA.compareTo(quantityB);
        });
        
        int count = 0;
        for (Object[] data : allProductsData) {
            if (count >= limit) break;
            
            Long productId = ((Number) data[0]).longValue();
            String productName = (String) data[1];
            String brandName = (String) data[2];
            String category = data[3].toString();
            Long quantitySold = ((Number) data[4]).longValue();
            BigDecimal revenue = (BigDecimal) data[5];
            BigDecimal averagePrice = (BigDecimal) data[6];
            Long orderCount = ((Number) data[7]).longValue();
            
            lowSellingProducts.add(ProductStatisticsDTO.LowSellingProductDTO.builder()
                    .productId(productId)
                    .productName(productName)
                    .brandName(brandName)
                    .category(category)
                    .quantitySold(quantitySold)
                    .revenue(revenue)
                    .build());
            
            count++;
        }
        
        return lowSellingProducts;
    }

    private List<ProductStatisticsDTO.BrandProductStatsDTO> getBrandProductStats() {
        List<ProductStatisticsDTO.BrandProductStatsDTO> brandStats = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30); // Last 30 days
        
        List<Object[]> brandData = brandRepository.getBrandProductStats(startDate, endDate);
        
        for (Object[] data : brandData) {
            Long brandId = ((Number) data[0]).longValue();
            String brandName = (String) data[1];
            Long productCount = ((Number) data[2]).longValue();
            Long quantitySold = ((Number) data[3]).longValue();
            BigDecimal revenue = (BigDecimal) data[4];
            BigDecimal averagePrice = (BigDecimal) data[5];
            Long orderCount = ((Number) data[6]).longValue();
            
            brandStats.add(ProductStatisticsDTO.BrandProductStatsDTO.builder()
                    .brandId(brandId)
                    .brandName(brandName)
                    .productCount(productCount)
                    .totalSold(quantitySold)
                    .totalRevenue(revenue != null ? revenue : BigDecimal.ZERO)
                    .averagePrice(averagePrice != null ? averagePrice : BigDecimal.ZERO)
                    .build());
        }
        
        return brandStats;
    }

    private List<ProductStatisticsDTO.CategoryStatsDTO> getCategoryStats() {
        List<ProductStatisticsDTO.CategoryStatsDTO> categoryStats = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30); // Last 30 days
        
        List<Object[]> categoryData = productModelRepository.getCategoryStats(startDate, endDate);
        
        for (Object[] data : categoryData) {
            String category = data[0].toString();
            Long productCount = ((Number) data[1]).longValue();
            Long quantitySold = ((Number) data[2]).longValue();
            BigDecimal revenue = (BigDecimal) data[3];
            BigDecimal averagePrice = (BigDecimal) data[4];
            Long orderCount = ((Number) data[5]).longValue();
            
            categoryStats.add(ProductStatisticsDTO.CategoryStatsDTO.builder()
                    .category(category)
                    .productCount(productCount)
                    .totalSold(quantitySold)
                    .totalRevenue(revenue != null ? revenue : BigDecimal.ZERO)
                    .averagePrice(averagePrice != null ? averagePrice : BigDecimal.ZERO)
                    .build());
        }
        
        return categoryStats;
    }

    private ProductStatisticsDTO.PriceStatsDTO getPriceStats() {
        return ProductStatisticsDTO.PriceStatsDTO.builder().build(); // Placeholder
    }

    private List<ProductStatisticsDTO.NewProductDTO> getNewProducts(int limit) {
        List<ProductStatisticsDTO.NewProductDTO> newProducts = new ArrayList<>();
        
        List<Object[]> newProductsData = productModelRepository.getNewProducts(limit);
        
        for (Object[] data : newProductsData) {
            Long productId = ((Number) data[0]).longValue();
            String productName = (String) data[1];
            String brandName = (String) data[2];
            String category = data[3].toString();
            BigDecimal averagePrice = (BigDecimal) data[4];
            LocalDateTime createdAt = ((java.sql.Timestamp) data[5]).toLocalDateTime();
            
            newProducts.add(ProductStatisticsDTO.NewProductDTO.builder()
                    .productId(productId)
                    .productName(productName)
                    .brandName(brandName)
                    .category(category)
                    .createdDate(createdAt.toLocalDate())
                    .build());
        }
        
        return newProducts;
    }

    private List<ProductStatisticsDTO.LowStockProductDTO> getLowStockProducts(int limit) {
        List<ProductStatisticsDTO.LowStockProductDTO> lowStockProducts = new ArrayList<>();
        
        List<Object[]> lowStockData = productModelRepository.getLowStockProducts(limit);
        
        for (Object[] data : lowStockData) {
            Long productId = ((Number) data[0]).longValue();
            String productName = (String) data[1];
            String brandName = (String) data[2];
            Integer quantity = ((Number) data[3]).intValue();
            BigDecimal averagePrice = (BigDecimal) data[4];
            
            lowStockProducts.add(ProductStatisticsDTO.LowStockProductDTO.builder()
                    .productId(productId)
                    .productName(productName)
                    .brandName(brandName)
                    .currentStock(quantity.longValue())
                    .unitPrice(averagePrice != null ? averagePrice : BigDecimal.ZERO)
                    .build());
        }
        
        return lowStockProducts;
    }

    private List<ProductStatisticsDTO.OutOfStockProductDTO> getOutOfStockProducts(int limit) {
        List<ProductStatisticsDTO.OutOfStockProductDTO> outOfStockProducts = new ArrayList<>();
        
        List<Object[]> outOfStockData = productModelRepository.getOutOfStockProducts(limit);
        
        for (Object[] data : outOfStockData) {
            Long productId = ((Number) data[0]).longValue();
            String productName = (String) data[1];
            String brandName = (String) data[2];
            BigDecimal averagePrice = (BigDecimal) data[3];
            
            outOfStockProducts.add(ProductStatisticsDTO.OutOfStockProductDTO.builder()
                    .productId(productId)
                    .productName(productName)
                    .brandName(brandName)
                    .unitPrice(averagePrice != null ? averagePrice : BigDecimal.ZERO)
                    .build());
        }
        
        return outOfStockProducts;
    }

    private List<DashboardStatsDTO.ChartDataDTO> getRevenueChart(int days) {
        List<DashboardStatsDTO.ChartDataDTO> chartData = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days - 1);
        
        List<Object[]> dailyStats = salesOrderRepository.getDailyOrderStats(startDate, endDate);
        
        for (Object[] stat : dailyStats) {
            LocalDateTime dateTime = (LocalDateTime) stat[0];
            LocalDate date = dateTime.toLocalDate();
            Long count = ((Number) stat[1]).longValue();
            BigDecimal revenue = (BigDecimal) stat[2];
            
            chartData.add(DashboardStatsDTO.ChartDataDTO.builder()
                    .label(date.toString())
                    .value(revenue)
                    .type("revenue")
                    .build());
        }
        
        return chartData;
    }

    private List<DashboardStatsDTO.ChartDataDTO> getCustomerChart(int days) {
        List<DashboardStatsDTO.ChartDataDTO> chartData = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days - 1);
        
        // Get daily new customers for the period
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            Long newCustomers = customerRepository.countByCreatedAtAfter(date.atStartOfDay()) - 
                               customerRepository.countByCreatedAtAfter(date.plusDays(1).atStartOfDay());
            
            chartData.add(DashboardStatsDTO.ChartDataDTO.builder()
                    .label(date.toString())
                    .value(BigDecimal.valueOf(newCustomers))
                    .type("customers")
                    .build());
        }
        
        return chartData;
    }

    private List<DashboardStatsDTO.TopProductSummaryDTO> getTopProductsSummary(int limit) {
        List<DashboardStatsDTO.TopProductSummaryDTO> topProducts = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30); // Last 30 days
        
        List<Object[]> topProductsData = salesOrderRepository.getTopProductsByRevenue(startDate, endDate);
        
        int count = 0;
        for (Object[] data : topProductsData) {
            if (count >= limit) break;
            
            Long productId = ((Number) data[0]).longValue();
            String productName = (String) data[1];
            String brandName = (String) data[2];
            Long quantitySold = ((Number) data[3]).longValue();
            BigDecimal revenue = (BigDecimal) data[4];
            
            topProducts.add(DashboardStatsDTO.TopProductSummaryDTO.builder()
                    .productId(productId)
                    .productName(productName)
                    .brandName(brandName)
                    .quantitySold(quantitySold)
                    .revenue(revenue)
                    .build());
            
            count++;
        }
        
        return topProducts;
    }

    private List<DashboardStatsDTO.TopCustomerSummaryDTO> getTopCustomersSummary(int limit) {
        List<DashboardStatsDTO.TopCustomerSummaryDTO> topCustomers = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30); // Last 30 days
        
        List<Object[]> topCustomersData = salesOrderRepository.getTopCustomersByRevenue(startDate, endDate);
        
        int count = 0;
        for (Object[] data : topCustomersData) {
            if (count >= limit) break;
            
            Long customerId = ((Number) data[0]).longValue();
            String customerName = (String) data[1];
            Long orderCount = ((Number) data[2]).longValue();
            BigDecimal totalSpent = (BigDecimal) data[3];
            
            topCustomers.add(DashboardStatsDTO.TopCustomerSummaryDTO.builder()
                    .customerId(customerId)
                    .customerName(customerName)
                    .totalOrders(orderCount)
                    .totalSpent(totalSpent)
                    .tier("UNKNOWN") // TODO: Get actual tier
                    .build());
            
            count++;
        }
        
        return topCustomers;
    }

    private List<DashboardStatsDTO.BrandSummaryDTO> getBrandSummary() {
        List<DashboardStatsDTO.BrandSummaryDTO> brandSummary = new ArrayList<>();
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30); // Last 30 days
        
        List<Object[]> brandData = brandRepository.getBrandSummaryByRevenue(startDate, endDate);
        
        for (Object[] data : brandData) {
            Long brandId = ((Number) data[0]).longValue();
            String brandName = (String) data[1];
            Long productCount = ((Number) data[2]).longValue();
            BigDecimal revenue = (BigDecimal) data[3];
            
            brandSummary.add(DashboardStatsDTO.BrandSummaryDTO.builder()
                    .brandId(brandId)
                    .brandName(brandName)
                    .productCount(productCount)
                    .totalRevenue(revenue != null ? revenue : BigDecimal.ZERO)
                    .totalSold(0L) // TODO: Calculate total sold
                    .marketShare(0.0) // TODO: Calculate market share
                    .build());
        }
        
        return brandSummary;
    }

    private List<DashboardStatsDTO.AlertDTO> getAlerts() {
        List<DashboardStatsDTO.AlertDTO> alerts = new ArrayList<>();
        
        // Check for low stock products
        Long lowStockCount = stockItemRepository.countLowStockItems();
        if (lowStockCount > 0) {
            alerts.add(DashboardStatsDTO.AlertDTO.builder()
                    .type("WARNING")
                    .title("Low Stock Alert")
                    .message(lowStockCount + " products are running low on stock")
                    .build());
        }
        
        // Check for out of stock products
        Long outOfStockCount = stockItemRepository.countOutOfStockItems();
        if (outOfStockCount > 0) {
            alerts.add(DashboardStatsDTO.AlertDTO.builder()
                    .type("ERROR")
                    .title("Out of Stock Alert")
                    .message(outOfStockCount + " products are out of stock")
                    .build());
        }
        
        // Check for pending orders
        Long pendingOrdersCount = salesOrderRepository.countPendingOrders();
        if (pendingOrdersCount > 10) {
            alerts.add(DashboardStatsDTO.AlertDTO.builder()
                    .type("INFO")
                    .title("High Pending Orders")
                    .message(pendingOrdersCount + " orders are pending")
                    .build());
        }
        
        return alerts;
    }
}
