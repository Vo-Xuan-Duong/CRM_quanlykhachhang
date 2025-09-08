package com.example.Backend.repositorys;

import com.example.Backend.models.LoyaltyTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface LoyaltyTransactionRepository extends JpaRepository<LoyaltyTransaction, Long> {

    Page<LoyaltyTransaction> findByCustomer_Id(Long customerId, Pageable pageable);
    
    List<LoyaltyTransaction> findByType(LoyaltyTransaction.Type type);
    
    List<LoyaltyTransaction> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
    
    @Query("SELECT SUM(lt.points) FROM LoyaltyTransaction lt WHERE lt.customer.id = :customerId AND lt.type = 'EARN'")
    Integer sumEarnedPointsByCustomerId(@Param("customerId") Long customerId);
    
    @Query("SELECT SUM(lt.points) FROM LoyaltyTransaction lt WHERE lt.customer.id = :customerId AND lt.type = 'REDEEM'")
    Integer sumRedeemedPointsByCustomerId(@Param("customerId") Long customerId);
    
    @Query("SELECT SUM(lt.points) FROM LoyaltyTransaction lt WHERE lt.type = 'EARN'")
    Integer sumTotalEarnedPoints();
    
    @Query("SELECT SUM(lt.points) FROM LoyaltyTransaction lt WHERE lt.type = 'REDEEM'")
    Integer sumTotalRedeemedPoints();
    
    @Query("SELECT COUNT(DISTINCT lt.customer.id) FROM LoyaltyTransaction lt")
    long countDistinctCustomers();
    
    @Query("SELECT COUNT(DISTINCT lt.customer.id) FROM LoyaltyTransaction lt WHERE lt.createdAt >= :date")
    long countActiveLoyaltyMembersAfter(@Param("date") LocalDateTime date);
    
    @Query("SELECT lt.customer.id, SUM(lt.points) FROM LoyaltyTransaction lt WHERE lt.type = 'EARN' GROUP BY lt.customer.id")
    List<Object[]> sumEarnedPointsByCustomer();
    
    @Query("SELECT lt.customer.id, SUM(lt.points) FROM LoyaltyTransaction lt WHERE lt.type = 'REDEEM' GROUP BY lt.customer.id")
    List<Object[]> sumRedeemedPointsByCustomer();
}