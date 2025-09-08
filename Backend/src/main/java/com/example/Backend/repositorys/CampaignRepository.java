package com.example.Backend.repositorys;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.Backend.models.Campaign;

@Repository
public interface CampaignRepository extends JpaRepository<Campaign, Long> {

    List<Campaign> findByStatus(Campaign.CampaignStatus status);

    List<Campaign> findByType(Campaign.CampaignType type);

    List<Campaign> findByCreatedById(Long createdById);

    @Query("SELECT c FROM Campaign c WHERE c.startDate BETWEEN :startDate AND :endDate")
    List<Campaign> findCampaignsByDateRange(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);

    @Query("SELECT COUNT(c) FROM Campaign c WHERE c.status = :status")
    long countByStatus(@Param("status") Campaign.CampaignStatus status);

    @Query("SELECT c FROM Campaign c WHERE " +
           "(:keyword IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(c.description) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Campaign> searchCampaigns(@Param("keyword") String keyword, Pageable pageable);
}
