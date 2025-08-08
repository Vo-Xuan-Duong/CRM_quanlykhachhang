package com.example.Backend.repositorys;

import com.example.Backend.dtos.report.CustomerReportDto;
import com.example.Backend.models.Customer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByPhoneNumber(String phoneNumber);

    Optional<Customer> findByEmail(String email);

    boolean existsByPhoneNumber(String phoneNumber);

    boolean existsByEmail(String email);

    List<Customer> findByStatus(Customer.CustomerStatus status);

    @Query("SELECT c FROM Customer c WHERE " +
           "(:keyword IS NULL OR :keyword = '' OR " +
           "LOWER(c.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(c.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "c.phoneNumber LIKE CONCAT('%', :keyword, '%') OR " +
           "LOWER(c.email) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Customer> searchCustomers(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT c FROM Customer c WHERE c.status = :status")
    Page<Customer> findByStatus(@Param("status") Customer.CustomerStatus status, Pageable pageable);

    @Query("SELECT c FROM Customer c WHERE c.city = :city")
    List<Customer> findByCity(@Param("city") String city);

    @Query("SELECT c FROM Customer c WHERE c.createdAt BETWEEN :startDate AND :endDate")
    List<Customer> findByCreatedAtBetween(@Param("startDate") LocalDateTime startDate,
                                        @Param("endDate") LocalDateTime endDate);

    // Statistics queries for reports
    @Query("SELECT COUNT(c) FROM Customer c WHERE c.status = :status")
    Long countByStatus(@Param("status") String status);

    @Query("SELECT COUNT(c) FROM Customer c WHERE c.createdAt >= :startDate AND c.createdAt <= :endDate")
    Long countCustomersByPeriod(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    // Customer report query
    @Query(value = """
        SELECT 
            c.id as customerId,
            CONCAT(c.first_name, ' ', c.last_name) as customerName,
            c.phone_number as phoneNumber,
            c.email as email,
            COUNT(o.id) as totalOrders,
            COALESCE(SUM(o.final_amount), 0) as totalSpent,
            MAX(o.created_at) as lastOrderDate,
            c.created_at as registrationDate,
            c.status as customerStatus,
            CASE 
                WHEN COALESCE(SUM(o.final_amount), 0) >= 10000000 THEN 'VIP'
                WHEN COALESCE(SUM(o.final_amount), 0) >= 5000000 THEN 'REGULAR'
                ELSE 'NEW'
            END as customerSegment
        FROM customers c
        LEFT JOIN orders o ON c.id = o.customer_id AND o.status = 'DELIVERED'
        GROUP BY c.id, c.first_name, c.last_name, c.phone_number, c.email, c.created_at, c.status
        ORDER BY 
            CASE WHEN :sortBy = 'totalSpent' AND :sortDirection = 'DESC' THEN COALESCE(SUM(o.final_amount), 0) END DESC,
            CASE WHEN :sortBy = 'totalSpent' AND :sortDirection = 'ASC' THEN COALESCE(SUM(o.final_amount), 0) END ASC,
            CASE WHEN :sortBy = 'totalOrders' AND :sortDirection = 'DESC' THEN COUNT(o.id) END DESC,
            CASE WHEN :sortBy = 'totalOrders' AND :sortDirection = 'ASC' THEN COUNT(o.id) END ASC,
            CASE WHEN :sortBy = 'registrationDate' AND :sortDirection = 'DESC' THEN c.created_at END DESC,
            CASE WHEN :sortBy = 'registrationDate' AND :sortDirection = 'ASC' THEN c.created_at END ASC,
            c.id
        LIMIT :limit OFFSET :offset
        """, nativeQuery = true)
    List<Object[]> getCustomerReportNative(@Param("limit") int limit,
                                          @Param("offset") int offset,
                                          @Param("sortBy") String sortBy,
                                          @Param("sortDirection") String sortDirection);

    // Default method implementation
    default List<CustomerReportDto> getCustomerReport(int page, int size, String sortBy, String sortDirection) {
        int offset = page * size;
        List<Object[]> results = getCustomerReportNative(size, offset, sortBy, sortDirection);
        return results.stream().map(row -> CustomerReportDto.builder()
                .customerId(((Number) row[0]).longValue())
                .customerName((String) row[1])
                .phoneNumber((String) row[2])
                .email((String) row[3])
                .totalOrders(((Number) row[4]).longValue())
                .totalSpent((java.math.BigDecimal) row[5])
                .lastOrderDate(row[6] != null ? ((java.sql.Timestamp) row[6]).toLocalDateTime() : null)
                .registrationDate(((java.sql.Timestamp) row[7]).toLocalDateTime())
                .customerStatus((String) row[8])
                .customerSegment((String) row[9])
                .build()).toList();
    }
}
