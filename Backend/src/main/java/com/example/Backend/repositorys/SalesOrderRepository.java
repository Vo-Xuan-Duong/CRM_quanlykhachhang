package com.example.Backend.repositorys;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.Backend.models.Customer;
import com.example.Backend.models.SalesOrder;
import com.example.Backend.models.SalesOrder.OrderStatus;
import com.example.Backend.models.User;

@Repository
public interface SalesOrderRepository extends JpaRepository<SalesOrder, String> {

    List<SalesOrder> findByCustomer(Customer customer);

    List<SalesOrder> findByCustomerId(Long customerId);

    List<SalesOrder> findByUser(User user);

    List<SalesOrder> findByUserId(Long userId);

    List<SalesOrder> findByStatus(OrderStatus status);

    Page<SalesOrder> findByStatus(OrderStatus status, Pageable pageable);

    @Query("SELECT so FROM SalesOrder so WHERE so.orderDate BETWEEN :startDate AND :endDate")
    List<SalesOrder> findByOrderDateBetween(@Param("startDate") LocalDate startDate,
                                           @Param("endDate") LocalDate endDate);

    @Query("SELECT so FROM SalesOrder so WHERE " +
           "(:customerId IS NULL OR so.customer.id = :customerId) AND " +
           "(:userId IS NULL OR so.user.id = :userId) AND " +
           "(:status IS NULL OR so.status = :status) AND " +
           "(:startDate IS NULL OR so.orderDate >= :startDate) AND " +
           "(:endDate IS NULL OR so.orderDate <= :endDate)")
    Page<SalesOrder> findBySearchCriteria(@Param("customerId") Long customerId,
                                         @Param("userId") Long userId,
                                         @Param("status") OrderStatus status,
                                         @Param("startDate") LocalDate startDate,
                                         @Param("endDate") LocalDate endDate,
                                         Pageable pageable);

    @Query("SELECT SUM(so.total) FROM SalesOrder so WHERE so.status = 'PAID' AND so.orderDate BETWEEN :startDate AND :endDate")
    BigDecimal getTotalSalesBetween(@Param("startDate") LocalDate startDate,
                                   @Param("endDate") LocalDate endDate);

    @Query("SELECT COUNT(so) FROM SalesOrder so WHERE so.status = :status")
    long countByStatus(@Param("status") OrderStatus status);

    @Query("SELECT so.status, COUNT(so) FROM SalesOrder so GROUP BY so.status")
    List<SalesOrder> getOrderCountByStatus();

    @Query("SELECT so.orderDate, COUNT(so), SUM(so.total) FROM SalesOrder so " +
           "WHERE so.status = 'PAID' AND so.orderDate BETWEEN :startDate AND :endDate " +
           "GROUP BY so.orderDate ORDER BY so.orderDate")
    List<SalesOrder> getDailySalesReport(@Param("startDate") LocalDate startDate,
                                      @Param("endDate") LocalDate endDate);

    @Query("SELECT u.fullName, COUNT(so), SUM(so.total) FROM SalesOrder so JOIN so.user u " +
           "WHERE so.status = 'PAID' AND so.orderDate BETWEEN :startDate AND :endDate " +
           "GROUP BY u.id, u.fullName ORDER BY SUM(so.total) DESC")
    List<SalesOrder> getSalesPerformanceByUser(@Param("startDate") LocalDate startDate,
                                            @Param("endDate") LocalDate endDate);

    // Customer statistics methods
    @Query("SELECT COUNT(so) FROM SalesOrder so WHERE so.customer.id = :customerId AND so.status IN ('PAID', 'DELIVERED')")
    Long countCompletedOrdersByCustomer(@Param("customerId") Long customerId);

    @Query("SELECT COALESCE(SUM(so.total), 0) FROM SalesOrder so WHERE so.customer.id = :customerId AND so.status IN ('PAID', 'DELIVERED')")
    BigDecimal getTotalSpentByCustomer(@Param("customerId") Long customerId);

    @Query("SELECT MAX(so.createdAt) FROM SalesOrder so WHERE so.customer.id = :customerId AND so.status IN ('PAID', 'DELIVERED')")
    Optional<LocalDateTime> getLastOrderDateByCustomer(@Param("customerId") Long customerId);

    // Additional methods for statistics
    @Query("SELECT COUNT(so) FROM SalesOrder so WHERE so.status = 'PAID'")
    Long countCompletedOrders();

    @Query("SELECT COUNT(so) FROM SalesOrder so WHERE so.status = 'PENDING'")
    Long countPendingOrders();

    @Query("SELECT COUNT(so) FROM SalesOrder so WHERE so.status = 'CANCELLED'")
    Long countCancelledOrders();

    @Query("SELECT AVG(so.total) FROM SalesOrder so WHERE so.status = 'PAID'")
    BigDecimal getAverageOrderValue();

    @Query("SELECT SUM(so.total) FROM SalesOrder so WHERE so.status = 'PAID'")
    BigDecimal getTotalOrderValue();

//    @Query("SELECT so.status, COUNT(so) FROM SalesOrder so GROUP BY so.status")
//    List<Object[]> getOrderCountByStatus();

    @Query("SELECT so.orderDate, COUNT(so), SUM(so.total) FROM SalesOrder so " +
           "WHERE so.status = 'PAID' AND so.orderDate BETWEEN :startDate AND :endDate " +
           "GROUP BY so.orderDate ORDER BY so.orderDate")
    List<Object[]> getDailyOrderStats(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT c.id, c.fullName, COUNT(so), SUM(so.total) FROM SalesOrder so JOIN so.customer c " +
           "WHERE so.status = 'PAID' AND so.orderDate BETWEEN :startDate AND :endDate " +
           "GROUP BY c.id, c.fullName ORDER BY SUM(so.total) DESC")
    List<Object[]> getTopCustomersByRevenue(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT soi.sku.model.id, soi.sku.model.name, soi.sku.model.brand.name, " +
           "SUM(soi.quantity), SUM(soi.quantity * soi.unitPrice) FROM SalesOrderItem soi JOIN soi.order so " +
           "WHERE so.status = 'PAID' AND so.orderDate BETWEEN :startDate AND :endDate " +
               "GROUP BY soi.sku.model.id, soi.sku.model.name, soi.sku.model.brand.name " +
           "ORDER BY SUM(soi.quantity * soi.unitPrice) DESC")
    List<Object[]> getTopProductsByRevenue(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT soi.sku.model.id, soi.sku.model.name, soi.sku.model.brand.name, " +
           "soi.sku.model.category, SUM(soi.quantity), SUM(soi.quantity * soi.unitPrice), " +
           "AVG(soi.unitPrice), COUNT(DISTINCT so.id) FROM SalesOrderItem soi JOIN soi.order so " +
           "WHERE so.status = 'PAID' AND so.orderDate BETWEEN :startDate AND :endDate " +
           "GROUP BY soi.sku.model.id, soi.sku.model.name, soi.sku.model.brand.name, soi.sku.model.category " +
           "ORDER BY SUM(soi.quantity * soi.unitPrice) DESC")
    List<Object[]> getTopSellingProductsDetailed(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT FUNCTION('YEAR', so.orderDate), FUNCTION('MONTH', so.orderDate), COUNT(so), SUM(so.total) FROM SalesOrder so " +
           "WHERE so.status = 'PAID' AND so.orderDate BETWEEN :startDate AND :endDate " +
           "GROUP BY FUNCTION('YEAR', so.orderDate), FUNCTION('MONTH', so.orderDate) ORDER BY FUNCTION('YEAR', so.orderDate), FUNCTION('MONTH', so.orderDate)")
    List<Object[]> getMonthlyOrderStats(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
}
