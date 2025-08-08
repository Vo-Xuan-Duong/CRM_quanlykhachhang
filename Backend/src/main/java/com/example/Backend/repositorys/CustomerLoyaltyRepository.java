package com.example.Backend.repositorys;

import com.example.Backend.models.CustomerLoyalty;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface CustomerLoyaltyRepository extends JpaRepository<CustomerLoyalty, Long> {

    Optional<CustomerLoyalty> findByCustomerId(Long customerId);

    List<CustomerLoyalty> findByTier(CustomerLoyalty.LoyaltyTier tier);

    @Query("SELECT cl FROM CustomerLoyalty cl WHERE cl.tier = :tier")
    Page<CustomerLoyalty> findByTier(@Param("tier") CustomerLoyalty.LoyaltyTier tier, Pageable pageable);

    @Query("SELECT cl FROM CustomerLoyalty cl WHERE cl.availablePoints >= :minPoints")
    List<CustomerLoyalty> findCustomersWithMinPoints(@Param("minPoints") Integer minPoints);

    @Query("SELECT cl FROM CustomerLoyalty cl WHERE cl.totalSpent >= :minSpent")
    List<CustomerLoyalty> findCustomersWithMinSpending(@Param("minSpent") BigDecimal minSpent);

    @Query("SELECT cl FROM CustomerLoyalty cl WHERE cl.lastPurchaseDate < :dateThreshold")
    List<CustomerLoyalty> findInactiveCustomers(@Param("dateThreshold") LocalDateTime dateThreshold);

    @Query("SELECT COUNT(cl) FROM CustomerLoyalty cl WHERE cl.tier = :tier")
    Long countByTier(@Param("tier") CustomerLoyalty.LoyaltyTier tier);

    @Query("SELECT SUM(cl.totalSpent) FROM CustomerLoyalty cl")
    BigDecimal getTotalCustomerSpending();

    @Query("SELECT AVG(cl.totalSpent) FROM CustomerLoyalty cl")
    BigDecimal getAverageCustomerSpending();

    @Query("SELECT cl FROM CustomerLoyalty cl ORDER BY cl.totalSpent DESC")
    Page<CustomerLoyalty> findTopSpenders(Pageable pageable);

    @Query("SELECT cl FROM CustomerLoyalty cl WHERE cl.tierUpgradeDate >= :startDate AND cl.tierUpgradeDate <= :endDate")
    List<CustomerLoyalty> findRecentTierUpgrades(@Param("startDate") LocalDateTime startDate,
                                                @Param("endDate") LocalDateTime endDate);
}
