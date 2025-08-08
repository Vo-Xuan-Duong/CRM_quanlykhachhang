package com.example.Backend.repositorys;

import com.example.Backend.models.CustomerCareTask;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CustomerCareTaskRepository extends JpaRepository<CustomerCareTask, Long> {

    List<CustomerCareTask> findByCustomerId(Long customerId);

    List<CustomerCareTask> findByAssignedToId(Long userId);

    List<CustomerCareTask> findByStatus(CustomerCareTask.TaskStatus status);

    List<CustomerCareTask> findByType(CustomerCareTask.TaskType type);

    @Query("SELECT t FROM CustomerCareTask t WHERE t.assignedTo.id = :userId AND t.status = :status")
    Page<CustomerCareTask> findByAssignedToAndStatus(@Param("userId") Long userId,
                                                     @Param("status") CustomerCareTask.TaskStatus status,
                                                     Pageable pageable);

    @Query("SELECT t FROM CustomerCareTask t WHERE t.dueDate < :currentDate AND t.status NOT IN ('COMPLETED', 'CANCELLED')")
    List<CustomerCareTask> findOverdueTasks(@Param("currentDate") LocalDateTime currentDate);

    @Query("SELECT t FROM CustomerCareTask t WHERE t.dueDate BETWEEN :startDate AND :endDate AND t.status NOT IN ('COMPLETED', 'CANCELLED')")
    List<CustomerCareTask> findTasksDueSoon(@Param("startDate") LocalDateTime startDate,
                                           @Param("endDate") LocalDateTime endDate);

    @Query("SELECT t FROM CustomerCareTask t WHERE t.priority = :priority AND t.status = 'PENDING'")
    List<CustomerCareTask> findPendingTasksByPriority(@Param("priority") CustomerCareTask.Priority priority);

    @Query("SELECT COUNT(t) FROM CustomerCareTask t WHERE t.assignedTo.id = :userId AND t.status = :status")
    Long countByAssignedToAndStatus(@Param("userId") Long userId, @Param("status") CustomerCareTask.TaskStatus status);

    @Query("SELECT COUNT(t) FROM CustomerCareTask t WHERE t.status = :status")
    Long countByStatus(@Param("status") CustomerCareTask.TaskStatus status);

    @Query("SELECT t FROM CustomerCareTask t WHERE t.customer.id = :customerId ORDER BY t.createdAt DESC")
    Page<CustomerCareTask> findByCustomerIdOrderByCreatedAtDesc(@Param("customerId") Long customerId, Pageable pageable);

    @Query("SELECT t FROM CustomerCareTask t WHERE t.type = :type AND t.createdAt >= :startDate AND t.createdAt <= :endDate")
    List<CustomerCareTask> findByTypeAndDateRange(@Param("type") CustomerCareTask.TaskType type,
                                                 @Param("startDate") LocalDateTime startDate,
                                                 @Param("endDate") LocalDateTime endDate);
}
