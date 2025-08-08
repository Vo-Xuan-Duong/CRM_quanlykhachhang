package com.example.Backend.repositorys;

import com.example.Backend.dtos.report.RevenueReportDto;
import com.example.Backend.dtos.report.SalesReportDto;
import com.example.Backend.models.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {

    Optional<Order> findByOrderNumber(String orderNumber);

    boolean existsByOrderNumber(String orderNumber);

    List<Order> findByCustomerId(Long customerId);

    List<Order> findByStatus(Order.OrderStatus status);

    @Query("SELECT o FROM Order o WHERE o.customer.id = :customerId")
    Page<Order> findByCustomerId(@Param("customerId") Long customerId, Pageable pageable);

    @Query("SELECT o FROM Order o WHERE o.status = :status")
    Page<Order> findByStatus(@Param("status") Order.OrderStatus status, Pageable pageable);

    @Query("SELECT o FROM Order o WHERE o.createdAt BETWEEN :startDate AND :endDate")
    List<Order> findByCreatedAtBetween(@Param("startDate") LocalDateTime startDate,
                                     @Param("endDate") LocalDateTime endDate);

    @Query("SELECT o FROM Order o WHERE o.salesPerson.id = :salesPersonId")
    List<Order> findBySalesPersonId(@Param("salesPersonId") Long salesPersonId);

    // Statistics queries for reports
    @Query("SELECT SUM(o.finalAmount) FROM Order o WHERE o.status = 'DELIVERED'")
    BigDecimal getTotalRevenue();

    @Query("SELECT SUM(o.finalAmount) FROM Order o WHERE o.createdAt >= :startDate AND o.createdAt <= :endDate AND o.status = 'DELIVERED'")
    BigDecimal getRevenueByPeriod(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.status = :status")
    Long countByStatus(@Param("status") String status);

    @Query("SELECT AVG(o.finalAmount) FROM Order o WHERE o.status = 'DELIVERED'")
    Double getAverageOrderValue();

    // Sales report queries
    @Query(value = """
        SELECT 
            DATE(o.created_at) as date,
            COUNT(o.id) as totalOrders,
            COALESCE(SUM(o.final_amount), 0) as totalRevenue,
            COALESCE(AVG(o.final_amount), 0) as averageOrderValue,
            COUNT(DISTINCT o.customer_id) as customersServed,
            :period as period
        FROM orders o 
        WHERE DATE(o.created_at) >= :startDate 
        AND DATE(o.created_at) <= :endDate 
        AND o.status = 'DELIVERED'
        GROUP BY DATE(o.created_at)
        ORDER BY DATE(o.created_at)
        """, nativeQuery = true)
    List<Object[]> getSalesReportByPeriodNative(@Param("startDate") LocalDate startDate,
                                               @Param("endDate") LocalDate endDate,
                                               @Param("period") String period);

    @Query(value = """
        SELECT 
            DATE(o.created_at) as date,
            COALESCE(SUM(o.final_amount), 0) as totalRevenue,
            COALESCE(SUM(oi.quantity * p.cost), 0) as totalCost,
            COALESCE(SUM(o.final_amount) - SUM(oi.quantity * p.cost), 0) as profit,
            CASE 
                WHEN SUM(o.final_amount) > 0 
                THEN ROUND(((SUM(o.final_amount) - SUM(oi.quantity * p.cost)) / SUM(o.final_amount)) * 100, 2)
                ELSE 0 
            END as profitMargin,
            COUNT(o.id) as orderCount,
            :period as period
        FROM orders o 
        JOIN order_items oi ON o.id = oi.order_id
        JOIN products p ON oi.product_id = p.id
        WHERE DATE(o.created_at) >= :startDate 
        AND DATE(o.created_at) <= :endDate 
        AND o.status = 'DELIVERED'
        GROUP BY DATE(o.created_at)
        ORDER BY DATE(o.created_at)
        """, nativeQuery = true)
    List<Object[]> getRevenueReportByPeriodNative(@Param("startDate") LocalDate startDate,
                                                 @Param("endDate") LocalDate endDate,
                                                 @Param("period") String period);

    // Default method implementations
    default List<SalesReportDto> getSalesReportByPeriod(LocalDate startDate, LocalDate endDate, String period) {
        List<Object[]> results = getSalesReportByPeriodNative(startDate, endDate, period);
        return results.stream().map(row -> SalesReportDto.builder()
                .date((LocalDate) row[0])
                .totalOrders(((Number) row[1]).longValue())
                .totalRevenue((BigDecimal) row[2])
                .averageOrderValue(BigDecimal.valueOf(((Number) row[3]).doubleValue()))
                .customersServed(((Number) row[4]).longValue())
                .period((String) row[5])
                .build()).toList();
    }

    default List<RevenueReportDto> getRevenueReportByPeriod(LocalDate startDate, LocalDate endDate, String period) {
        List<Object[]> results = getRevenueReportByPeriodNative(startDate, endDate, period);
        return results.stream().map(row -> RevenueReportDto.builder()
                .date((LocalDate) row[0])
                .totalRevenue((BigDecimal) row[1])
                .totalCost((BigDecimal) row[2])
                .profit((BigDecimal) row[3])
                .profitMargin((BigDecimal) row[4])
                .orderCount(((Number) row[5]).longValue())
                .period((String) row[6])
                .build()).toList();
    }
}
