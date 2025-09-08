package com.example.Backend.repositorys;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.Backend.models.Customer;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Long>, JpaSpecificationExecutor<Customer> {

    // Tìm kiếm cơ bản
    Optional<Customer> findByPhone(String phone);
    Optional<Customer> findByEmail(String email);
    Optional<Customer> findByPhoneAndIsActiveTrue(String phone);

    // Tìm kiếm theo trạng thái
    Page<Customer> findByIsActiveTrue(Pageable pageable);
    Page<Customer> findByIsActiveFalse(Pageable pageable);

    // Tìm kiếm theo tier
    List<Customer> findByTier(Customer.CustomerTier tier);

    // Tìm kiếm theo thời gian
    List<Customer> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    // Kiểm tra tồn tại
    boolean existsByPhone(String phone);
    boolean existsByEmail(String email);
    boolean existsByPhoneAndIdNot(String phone, Long id);
    boolean existsByEmailAndIdNot(String email, Long id);

    // Thống kê
    @Query("SELECT COUNT(c) FROM Customer c WHERE c.isActive = true")
    long countActiveCustomers();

    @Query("SELECT COUNT(c) FROM Customer c WHERE c.tier = :tier")
    long countByTier(@Param("tier") Customer.CustomerTier tier);

    @Query("SELECT COUNT(c) FROM Customer c WHERE c.createdAt >= :date")
    long countCustomersCreatedAfter(@Param("date") LocalDateTime date);

    // Additional methods for statistics
    long countByIsActiveTrue();
    
    long countByCreatedAtAfter(LocalDateTime date);
    
    long countByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);

    // Tìm kiếm nâng cao
    @Query("SELECT c FROM Customer c WHERE " +
           "(:fullName IS NULL OR LOWER(c.fullName) LIKE LOWER(CONCAT('%', :fullName, '%'))) AND " +
           "(:phone IS NULL OR c.phone LIKE CONCAT('%', :phone, '%')) AND " +
           "(:email IS NULL OR LOWER(c.email) LIKE LOWER(CONCAT('%', :email, '%'))) AND " +
           "(:gender IS NULL OR c.gender = :gender) AND " +
           "(:tier IS NULL OR c.tier = :tier) AND " +
           "c.isActive = :isActive")
    Page<Customer> searchCustomers(
        @Param("fullName") String fullName,
        @Param("phone") String phone,
        @Param("email") String email,
        @Param("gender") Customer.Gender gender,
        @Param("tier") Customer.CustomerTier tier,
        @Param("isActive") Boolean isActive,
        Pageable pageable
    );

    // Filter customers who contain ALL given tag names
    @Query("SELECT DISTINCT c FROM Customer c JOIN c.tags t WHERE LOWER(t.name) IN :tagNames GROUP BY c HAVING COUNT(DISTINCT t.name) = :tagCount")
    Page<Customer> findByAllTagNames(@Param("tagNames") Set<String> lowerTagNames,
                                     @Param("tagCount") long tagCount,
                                     Pageable pageable);

    @Query("SELECT c.id, c.fullName, c.tier, COUNT(so), SUM(so.total) FROM Customer c " +
           "LEFT JOIN SalesOrder so ON c.id = so.customer.id " +
           "WHERE so.status = 'PAID' AND so.orderDate BETWEEN :startDate AND :endDate " +
           "GROUP BY c.id, c.fullName, c.tier ORDER BY SUM(so.total) DESC")
    List<Object[]> getTopCustomersByRevenue(@Param("startDate") java.time.LocalDate startDate, @Param("endDate") java.time.LocalDate endDate);

    @Query("SELECT FUNCTION('YEAR', c.createdAt), FUNCTION('MONTH', c.createdAt), COUNT(c) FROM Customer c " +
           "WHERE c.createdAt >= :startDate AND c.createdAt < :endDate " +
           "GROUP BY FUNCTION('YEAR', c.createdAt), FUNCTION('MONTH', c.createdAt) ORDER BY FUNCTION('YEAR', c.createdAt), FUNCTION('MONTH', c.createdAt)")
    List<Object[]> getMonthlyCustomerGrowth(@Param("startDate") java.time.LocalDate startDate, @Param("endDate") java.time.LocalDate endDate);

    @Query("SELECT c.createdAt, COUNT(c) FROM Customer c " +
           "WHERE c.createdAt >= :startDate AND c.createdAt < :endDate " +
           "GROUP BY c.createdAt ORDER BY c.createdAt")
    List<Object[]> getDailyNewCustomers(@Param("startDate") java.time.LocalDate startDate, @Param("endDate") java.time.LocalDate endDate);
}
