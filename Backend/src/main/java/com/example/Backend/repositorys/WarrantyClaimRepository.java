package com.example.Backend.repositorys;

import com.example.Backend.models.WarrantyClaim;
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
public interface WarrantyClaimRepository extends JpaRepository<WarrantyClaim, Long> {

    Optional<WarrantyClaim> findByClaimNumber(String claimNumber);

    boolean existsByClaimNumber(String claimNumber);

    List<WarrantyClaim> findByWarrantyId(Long warrantyId);

    List<WarrantyClaim> findByCustomerId(Long customerId);

    List<WarrantyClaim> findByStatus(WarrantyClaim.ClaimStatus status);

    List<WarrantyClaim> findByAssignedTechnicianId(Long technicianId);

    @Query("SELECT wc FROM WarrantyClaim wc WHERE wc.warranty.id = :warrantyId")
    Page<WarrantyClaim> findByWarrantyId(@Param("warrantyId") Long warrantyId, Pageable pageable);

    @Query("SELECT wc FROM WarrantyClaim wc WHERE wc.customer.id = :customerId")
    Page<WarrantyClaim> findByCustomerId(@Param("customerId") Long customerId, Pageable pageable);

    @Query("SELECT wc FROM WarrantyClaim wc WHERE wc.status = :status")
    Page<WarrantyClaim> findByStatus(@Param("status") WarrantyClaim.ClaimStatus status, Pageable pageable);

    @Query("SELECT wc FROM WarrantyClaim wc WHERE wc.assignedTechnician.id = :technicianId")
    Page<WarrantyClaim> findByAssignedTechnicianId(@Param("technicianId") Long technicianId, Pageable pageable);

    @Query("SELECT wc FROM WarrantyClaim wc WHERE wc.priority = :priority")
    Page<WarrantyClaim> findByPriority(@Param("priority") WarrantyClaim.Priority priority, Pageable pageable);

    @Query("SELECT wc FROM WarrantyClaim wc WHERE wc.type = :type")
    Page<WarrantyClaim> findByType(@Param("type") WarrantyClaim.ClaimType type, Pageable pageable);

    @Query("SELECT wc FROM WarrantyClaim wc WHERE wc.createdAt BETWEEN :startDate AND :endDate")
    List<WarrantyClaim> findByCreatedAtBetween(@Param("startDate") LocalDateTime startDate,
                                             @Param("endDate") LocalDateTime endDate);

    @Query("SELECT wc FROM WarrantyClaim wc WHERE " +
           "(:keyword IS NULL OR :keyword = '' OR " +
           "wc.claimNumber LIKE CONCAT('%', :keyword, '%') OR " +
           "LOWER(wc.issueDescription) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "wc.warranty.warrantyNumber LIKE CONCAT('%', :keyword, '%') OR " +
           "LOWER(wc.customer.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(wc.customer.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<WarrantyClaim> searchClaims(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT COUNT(wc) FROM WarrantyClaim wc WHERE wc.status = :status")
    Long countByStatus(@Param("status") WarrantyClaim.ClaimStatus status);

    @Query("SELECT wc FROM WarrantyClaim wc " +
           "LEFT JOIN FETCH wc.warranty w " +
           "LEFT JOIN FETCH w.product " +
           "LEFT JOIN FETCH wc.customer " +
           "WHERE wc.id = :id")
    Optional<WarrantyClaim> findByIdWithDetails(@Param("id") Long id);

    @Query("SELECT wc FROM WarrantyClaim wc WHERE wc.status IN ('SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'IN_PROGRESS')")
    List<WarrantyClaim> findActiveClaims();

    @Query("SELECT wc FROM WarrantyClaim wc WHERE wc.priority = 'URGENT' AND wc.status IN ('SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'IN_PROGRESS')")
    List<WarrantyClaim> findUrgentClaims();
}
