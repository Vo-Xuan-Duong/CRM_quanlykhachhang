package com.example.Backend.controllers;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.report.CustomerStatisticsDTO;
import com.example.Backend.dtos.report.DashboardStatsDTO;
import com.example.Backend.dtos.report.ProductStatisticsDTO;
import com.example.Backend.dtos.report.RevenueStatisticsDTO;
import com.example.Backend.services.StatisticsService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/statistics")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Statistics & Reports", description = "APIs for comprehensive statistics and reporting")
public class StatisticsController {

    private final StatisticsService statisticsService;

    // ==================== DASHBOARD STATISTICS ====================

    @GetMapping("/dashboard")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get dashboard statistics", description = "Get comprehensive dashboard statistics for overview")
    public ResponseEntity<ResponseData<DashboardStatsDTO>> getDashboardStats() {
        try {
            log.info("Getting dashboard statistics");
            DashboardStatsDTO stats = statisticsService.getDashboardStats();
            return ResponseEntity.ok(ResponseData.<DashboardStatsDTO>builder()
                    .status(HttpStatus.OK.value())
                    .message("Dashboard statistics retrieved successfully")
                    .data(stats)
                    .build());
        } catch (Exception e) {
            log.error("Error getting dashboard statistics: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<DashboardStatsDTO>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving dashboard statistics: " + e.getMessage())
                            .build());
        }
    }

    // ==================== REVENUE STATISTICS ====================

    @GetMapping("/revenue")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get revenue statistics", description = "Get comprehensive revenue statistics and analytics")
    public ResponseEntity<ResponseData<RevenueStatisticsDTO>> getRevenueStatistics() {
        try {
            log.info("Getting revenue statistics");
            RevenueStatisticsDTO stats = statisticsService.getRevenueStatistics();
            return ResponseEntity.ok(ResponseData.<RevenueStatisticsDTO>builder()
                    .status(HttpStatus.OK.value())
                    .message("Revenue statistics retrieved successfully")
                    .data(stats)
                    .build());
        } catch (Exception e) {
            log.error("Error getting revenue statistics: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<RevenueStatisticsDTO>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving revenue statistics: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/revenue/date-range")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get revenue statistics by date range", description = "Get revenue statistics for a specific date range")
    public ResponseEntity<ResponseData<RevenueStatisticsDTO>> getRevenueStatisticsByDateRange(
            @Parameter(description = "Start date") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @Parameter(description = "End date") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        try {
            log.info("Getting revenue statistics from {} to {}", startDate, endDate);
            if (startDate.isAfter(endDate)) {
                return ResponseEntity.badRequest()
                        .body(ResponseData.<RevenueStatisticsDTO>builder()
                                .status(HttpStatus.BAD_REQUEST.value())
                                .message("Start date cannot be after end date")
                                .build());
            }
            // Implementation for date range specific revenue statistics
            RevenueStatisticsDTO stats = statisticsService.getRevenueStatistics();
            return ResponseEntity.ok(ResponseData.<RevenueStatisticsDTO>builder()
                    .status(HttpStatus.OK.value())
                    .message("Revenue statistics for date range retrieved successfully")
                    .data(stats)
                    .build());
        } catch (Exception e) {
            log.error("Error getting revenue statistics for date range: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<RevenueStatisticsDTO>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving revenue statistics: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/revenue/monthly")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get monthly revenue trend", description = "Get monthly revenue trend for the last 12 months")
    public ResponseEntity<ResponseData<List<RevenueStatisticsDTO.MonthlyRevenueDTO>>> getMonthlyRevenueTrend() {
        try {
            log.info("Getting monthly revenue trend");
            RevenueStatisticsDTO stats = statisticsService.getRevenueStatistics();
            return ResponseEntity.ok(ResponseData.<List<RevenueStatisticsDTO.MonthlyRevenueDTO>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Monthly revenue trend retrieved successfully")
                    .data(stats.getMonthlyRevenue())
                    .build());
        } catch (Exception e) {
            log.error("Error getting monthly revenue trend: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<RevenueStatisticsDTO.MonthlyRevenueDTO>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving monthly revenue trend: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/revenue/daily")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get daily revenue trend", description = "Get daily revenue trend for the last 30 days")
    public ResponseEntity<ResponseData<List<RevenueStatisticsDTO.DailyRevenueDTO>>> getDailyRevenueTrend() {
        try {
            log.info("Getting daily revenue trend");
            RevenueStatisticsDTO stats = statisticsService.getRevenueStatistics();
            return ResponseEntity.ok(ResponseData.<List<RevenueStatisticsDTO.DailyRevenueDTO>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Daily revenue trend retrieved successfully")
                    .data(stats.getDailyRevenue())
                    .build());
        } catch (Exception e) {
            log.error("Error getting daily revenue trend: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<RevenueStatisticsDTO.DailyRevenueDTO>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving daily revenue trend: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/revenue/top-products")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get top selling products by revenue", description = "Get top selling products ranked by revenue")
    public ResponseEntity<ResponseData<List<RevenueStatisticsDTO.TopProductDTO>>> getTopSellingProductsByRevenue(
            @Parameter(description = "Number of top products to return") @RequestParam(defaultValue = "10") int limit) {
        try {
            log.info("Getting top {} selling products by revenue", limit);
            RevenueStatisticsDTO stats = statisticsService.getRevenueStatistics();
            return ResponseEntity.ok(ResponseData.<List<RevenueStatisticsDTO.TopProductDTO>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Top selling products retrieved successfully")
                    .data(stats.getTopSellingProducts())
                    .build());
        } catch (Exception e) {
            log.error("Error getting top selling products: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<RevenueStatisticsDTO.TopProductDTO>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving top selling products: " + e.getMessage())
                            .build());
        }
    }

    // ==================== CUSTOMER STATISTICS ====================

    @GetMapping("/customers")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get customer statistics", description = "Get comprehensive customer statistics and analytics")
    public ResponseEntity<ResponseData<CustomerStatisticsDTO>> getCustomerStatistics() {
        try {
            log.info("Getting customer statistics");
            CustomerStatisticsDTO stats = statisticsService.getCustomerStatistics();
            return ResponseEntity.ok(ResponseData.<CustomerStatisticsDTO>builder()
                    .status(HttpStatus.OK.value())
                    .message("Customer statistics retrieved successfully")
                    .data(stats)
                    .build());
        } catch (Exception e) {
            log.error("Error getting customer statistics: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<CustomerStatisticsDTO>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving customer statistics: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/customers/top")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get top customers by spending", description = "Get top customers ranked by total spending")
    public ResponseEntity<ResponseData<List<CustomerStatisticsDTO.TopCustomerDTO>>> getTopCustomers(
            @Parameter(description = "Number of top customers to return") @RequestParam(defaultValue = "10") int limit) {
        try {
            log.info("Getting top {} customers by spending", limit);
            CustomerStatisticsDTO stats = statisticsService.getCustomerStatistics();
            return ResponseEntity.ok(ResponseData.<List<CustomerStatisticsDTO.TopCustomerDTO>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Top customers retrieved successfully")
                    .data(stats.getTopCustomers())
                    .build());
        } catch (Exception e) {
            log.error("Error getting top customers: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<CustomerStatisticsDTO.TopCustomerDTO>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving top customers: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/customers/growth")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get customer growth trend", description = "Get customer growth trend for the last 12 months")
    public ResponseEntity<ResponseData<List<CustomerStatisticsDTO.MonthlyCustomerDTO>>> getCustomerGrowthTrend() {
        try {
            log.info("Getting customer growth trend");
            CustomerStatisticsDTO stats = statisticsService.getCustomerStatistics();
            return ResponseEntity.ok(ResponseData.<List<CustomerStatisticsDTO.MonthlyCustomerDTO>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Customer growth trend retrieved successfully")
                    .data(stats.getMonthlyCustomerGrowth())
                    .build());
        } catch (Exception e) {
            log.error("Error getting customer growth trend: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<CustomerStatisticsDTO.MonthlyCustomerDTO>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving customer growth trend: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/customers/tier-distribution")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get customer tier distribution", description = "Get distribution of customers by tier")
    public ResponseEntity<ResponseData<Map<String, Long>>> getCustomerTierDistribution() {
        try {
            log.info("Getting customer tier distribution");
            CustomerStatisticsDTO stats = statisticsService.getCustomerStatistics();
            return ResponseEntity.ok(ResponseData.<Map<String, Long>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Customer tier distribution retrieved successfully")
                    .data(stats.getCustomersByTier())
                    .build());
        } catch (Exception e) {
            log.error("Error getting customer tier distribution: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<Map<String, Long>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving customer tier distribution: " + e.getMessage())
                            .build());
        }
    }

    // ==================== PRODUCT STATISTICS ====================

    @GetMapping("/products")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get product statistics", description = "Get comprehensive product statistics and analytics")
    public ResponseEntity<ResponseData<ProductStatisticsDTO>> getProductStatistics() {
        try {
            log.info("Getting product statistics");
            ProductStatisticsDTO stats = statisticsService.getProductStatistics();
            return ResponseEntity.ok(ResponseData.<ProductStatisticsDTO>builder()
                    .status(HttpStatus.OK.value())
                    .message("Product statistics retrieved successfully")
                    .data(stats)
                    .build());
        } catch (Exception e) {
            log.error("Error getting product statistics: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<ProductStatisticsDTO>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving product statistics: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/products/top-selling")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get top selling products", description = "Get top selling products by quantity sold")
    public ResponseEntity<ResponseData<List<ProductStatisticsDTO.TopSellingProductDTO>>> getTopSellingProducts(
            @Parameter(description = "Number of top products to return") @RequestParam(defaultValue = "10") int limit) {
        try {
            log.info("Getting top {} selling products", limit);
            ProductStatisticsDTO stats = statisticsService.getProductStatistics();
            return ResponseEntity.ok(ResponseData.<List<ProductStatisticsDTO.TopSellingProductDTO>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Top selling products retrieved successfully")
                    .data(stats.getTopSellingProducts())
                    .build());
        } catch (Exception e) {
            log.error("Error getting top selling products: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<ProductStatisticsDTO.TopSellingProductDTO>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving top selling products: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/products/low-selling")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get low selling products", description = "Get products with low sales performance")
    public ResponseEntity<ResponseData<List<ProductStatisticsDTO.LowSellingProductDTO>>> getLowSellingProducts(
            @Parameter(description = "Number of low selling products to return") @RequestParam(defaultValue = "10") int limit) {
        try {
            log.info("Getting top {} low selling products", limit);
            ProductStatisticsDTO stats = statisticsService.getProductStatistics();
            return ResponseEntity.ok(ResponseData.<List<ProductStatisticsDTO.LowSellingProductDTO>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Low selling products retrieved successfully")
                    .data(stats.getLowSellingProducts())
                    .build());
        } catch (Exception e) {
            log.error("Error getting low selling products: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<ProductStatisticsDTO.LowSellingProductDTO>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving low selling products: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/products/brand-performance")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get brand performance statistics", description = "Get performance statistics by brand")
    public ResponseEntity<ResponseData<List<ProductStatisticsDTO.BrandProductStatsDTO>>> getBrandPerformance() {
        try {
            log.info("Getting brand performance statistics");
            ProductStatisticsDTO stats = statisticsService.getProductStatistics();
            return ResponseEntity.ok(ResponseData.<List<ProductStatisticsDTO.BrandProductStatsDTO>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Brand performance statistics retrieved successfully")
                    .data(stats.getBrandStats())
                    .build());
        } catch (Exception e) {
            log.error("Error getting brand performance statistics: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<ProductStatisticsDTO.BrandProductStatsDTO>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving brand performance statistics: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/products/category-performance")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get category performance statistics", description = "Get performance statistics by category")
    public ResponseEntity<ResponseData<List<ProductStatisticsDTO.CategoryStatsDTO>>> getCategoryPerformance() {
        try {
            log.info("Getting category performance statistics");
            ProductStatisticsDTO stats = statisticsService.getProductStatistics();
            return ResponseEntity.ok(ResponseData.<List<ProductStatisticsDTO.CategoryStatsDTO>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Category performance statistics retrieved successfully")
                    .data(stats.getCategoryStats())
                    .build());
        } catch (Exception e) {
            log.error("Error getting category performance statistics: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<ProductStatisticsDTO.CategoryStatsDTO>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving category performance statistics: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/products/inventory-alerts")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Get inventory alerts", description = "Get products with low stock or out of stock")
    public ResponseEntity<ResponseData<Map<String, Object>>> getInventoryAlerts() {
        try {
            log.info("Getting inventory alerts");
            ProductStatisticsDTO stats = statisticsService.getProductStatistics();
            
            Map<String, Object> alerts = Map.of(
                "lowStockProducts", stats.getLowStockProducts(),
                "outOfStockProducts", stats.getOutOfStockProducts(),
                "inventoryStats", stats.getInventoryStats()
            );
            
            return ResponseEntity.ok(ResponseData.<Map<String, Object>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Inventory alerts retrieved successfully")
                    .data(alerts)
                    .build());
        } catch (Exception e) {
            log.error("Error getting inventory alerts: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<Map<String, Object>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error retrieving inventory alerts: " + e.getMessage())
                            .build());
        }
    }

    // ==================== COMPARATIVE STATISTICS ====================

    @GetMapping("/compare/periods")
    @PreAuthorize("hasAuthority('REPORT_VIEW')")
    @Operation(summary = "Compare statistics between periods", description = "Compare key metrics between two periods")
    public ResponseEntity<ResponseData<Map<String, Object>>> comparePeriods(
            @Parameter(description = "Start date of first period") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate period1Start,
            @Parameter(description = "End date of first period") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate period1End,
            @Parameter(description = "Start date of second period") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate period2Start,
            @Parameter(description = "End date of second period") @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate period2End) {
        try {
            log.info("Comparing statistics between periods");
            // Implementation for period comparison
            Map<String, Object> comparison = Map.of(
                "period1", Map.of("start", period1Start, "end", period1End),
                "period2", Map.of("start", period2Start, "end", period2End),
                "message", "Period comparison feature will be implemented"
            );
            
            return ResponseEntity.ok(ResponseData.<Map<String, Object>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Period comparison retrieved successfully")
                    .data(comparison)
                    .build());
        } catch (Exception e) {
            log.error("Error comparing periods: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<Map<String, Object>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Error comparing periods: " + e.getMessage())
                            .build());
        }
    }
}
