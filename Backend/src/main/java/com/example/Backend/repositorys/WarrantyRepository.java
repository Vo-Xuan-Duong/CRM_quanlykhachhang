package com.example.Backend.repositorys;

import com.example.Backend.models.Warranty;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface WarrantyRepository extends JpaRepository<Warranty, Long> {

    Optional<Warranty> findByWarrantyNumber(String warrantyNumber);

    boolean existsByWarrantyNumber(String warrantyNumber);

    List<Warranty> findByCustomerId(Long customerId);

    List<Warranty> findByProductId(Long productId);

    List<Warranty> findByOrderId(Long orderId);

    List<Warranty> findByStatus(Warranty.WarrantyStatus status);

    @Query("SELECT w FROM Warranty w WHERE w.customer.id = :customerId")
    Page<Warranty> findByCustomerId(@Param("customerId") Long customerId, Pageable pageable);

    @Query("SELECT w FROM Warranty w WHERE w.status = :status")
    Page<Warranty> findByStatus(@Param("status") Warranty.WarrantyStatus status, Pageable pageable);

    @Query("SELECT w FROM Warranty w WHERE w.warrantyEndDate BETWEEN :startDate AND :endDate")
    List<Warranty> findByWarrantyEndDateBetween(@Param("startDate") LocalDate startDate,
                                               @Param("endDate") LocalDate endDate);

    @Query("SELECT w FROM Warranty w WHERE w.warrantyEndDate <= :date AND w.status = 'ACTIVE'")
    List<Warranty> findExpiredWarranties(@Param("date") LocalDate date);

    @Query("SELECT w FROM Warranty w WHERE w.warrantyEndDate BETWEEN :date AND :endDate AND w.status = 'ACTIVE'")
    List<Warranty> findWarrantiesExpiringBetween(@Param("date") LocalDate date,
                                                @Param("endDate") LocalDate endDate);

    @Query("SELECT w FROM Warranty w WHERE " +
           "(:keyword IS NULL OR :keyword = '' OR " +
           "w.warrantyNumber LIKE CONCAT('%', :keyword, '%') OR " +
           "w.serialNumber LIKE CONCAT('%', :keyword, '%') OR " +
           "w.imei LIKE CONCAT('%', :keyword, '%') OR " +
           "LOWER(w.product.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(w.customer.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(w.customer.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Warranty> searchWarranties(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT COUNT(w) FROM Warranty w WHERE w.status = :status")
    Long countByStatus(@Param("status") Warranty.WarrantyStatus status);

    @Query("SELECT w FROM Warranty w LEFT JOIN FETCH w.product LEFT JOIN FETCH w.customer WHERE w.id = :id")
    Optional<Warranty> findByIdWithDetails(@Param("id") Long id);
}
