package com.example.Backend.controllers;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.customercare.CustomerCareTaskDto;
import com.example.Backend.dtos.customercare.CustomerLoyaltyDto;
import com.example.Backend.models.CustomerLoyalty;
import com.example.Backend.services.CustomerCareTaskService;
import com.example.Backend.services.CustomerLoyaltyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/customer-care")
@RequiredArgsConstructor
@Tag(name = "Customer Care", description = "APIs for customer care and loyalty management")
public class CustomerCareController {

    private final CustomerLoyaltyService loyaltyService;
    private final CustomerCareTaskService taskService;

    // ===== LOYALTY MANAGEMENT =====

    @PostMapping("/loyalty/create/{customerId}")
    @Operation(summary = "Create loyalty account", 
               description = "Create a new loyalty account for a customer")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES')")
    public ResponseEntity<ResponseData<CustomerLoyaltyDto>> createLoyaltyAccount(
            @Parameter(description = "Customer ID") @PathVariable Long customerId) {
        try {
            CustomerLoyaltyDto loyalty = loyaltyService.createLoyaltyAccount(customerId);
            return ResponseEntity.ok(ResponseData.<CustomerLoyaltyDto>builder()
                    .status(200)
                    .message("Loyalty account created successfully")
                    .data(loyalty)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ResponseData.<CustomerLoyaltyDto>builder()
                            .status(400)
                            .message("Error creating loyalty account: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/loyalty/customer/{customerId}")
    @Operation(summary = "Get customer loyalty info", 
               description = "Get loyalty information for a specific customer")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES')")
    public ResponseEntity<ResponseData<CustomerLoyaltyDto>> getCustomerLoyalty(
            @Parameter(description = "Customer ID") @PathVariable Long customerId) {
        try {
            CustomerLoyaltyDto loyalty = loyaltyService.getLoyaltyByCustomerId(customerId);
            return ResponseEntity.ok(ResponseData.<CustomerLoyaltyDto>builder()
                    .status(200)
                    .message("Loyalty information retrieved successfully")
                    .data(loyalty)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ResponseData.<CustomerLoyaltyDto>builder()
                            .status(400)
                            .message("Error retrieving loyalty information: " + e.getMessage())
                            .build());
        }
    }

    @PostMapping("/loyalty/add-purchase/{customerId}")
    @Operation(summary = "Add purchase to loyalty", 
               description = "Add a purchase amount to customer's loyalty account")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES')")
    public ResponseEntity<ResponseData<CustomerLoyaltyDto>> addPurchase(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Purchase amount") @RequestParam BigDecimal amount) {
        try {
            CustomerLoyaltyDto loyalty = loyaltyService.addPurchase(customerId, amount);
            return ResponseEntity.ok(ResponseData.<CustomerLoyaltyDto>builder()
                    .status(200)
                    .message("Purchase added to loyalty account successfully")
                    .data(loyalty)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ResponseData.<CustomerLoyaltyDto>builder()
                            .status(400)
                            .message("Error adding purchase: " + e.getMessage())
                            .build());
        }
    }

    @PostMapping("/loyalty/redeem-points/{customerId}")
    @Operation(summary = "Redeem loyalty points", 
               description = "Redeem points from customer's loyalty account")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES')")
    public ResponseEntity<ResponseData<CustomerLoyaltyDto>> redeemPoints(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Points to redeem") @RequestParam Integer points) {
        try {
            CustomerLoyaltyDto loyalty = loyaltyService.redeemPoints(customerId, points);
            return ResponseEntity.ok(ResponseData.<CustomerLoyaltyDto>builder()
                    .status(200)
                    .message("Points redeemed successfully")
                    .data(loyalty)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ResponseData.<CustomerLoyaltyDto>builder()
                            .status(400)
                            .message("Error redeeming points: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/loyalty/by-tier")
    @Operation(summary = "Get customers by loyalty tier", 
               description = "Get customers filtered by loyalty tier")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ResponseData<Page<CustomerLoyaltyDto>>> getCustomersByTier(
            @Parameter(description = "Loyalty tier") @RequestParam String tier,
            @Parameter(description = "Page number") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            CustomerLoyalty.LoyaltyTier loyaltyTier = CustomerLoyalty.LoyaltyTier.valueOf(tier.toUpperCase());
            Page<CustomerLoyaltyDto> customers = loyaltyService.getCustomersByTier(loyaltyTier, pageable);
            return ResponseEntity.ok(ResponseData.<Page<CustomerLoyaltyDto>>builder()
                    .status(200)
                    .message("Customers by tier retrieved successfully")
                    .data(customers)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ResponseData.<Page<CustomerLoyaltyDto>>builder()
                            .status(400)
                            .message("Error retrieving customers by tier: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/loyalty/top-spenders")
    @Operation(summary = "Get top spending customers", 
               description = "Get customers with highest spending")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ResponseData<List<CustomerLoyaltyDto>>> getTopSpenders(
            @Parameter(description = "Number of customers to return") @RequestParam(defaultValue = "10") int limit) {
        try {
            List<CustomerLoyaltyDto> topSpenders = loyaltyService.getTopSpenders(limit);
            return ResponseEntity.ok(ResponseData.<List<CustomerLoyaltyDto>>builder()
                    .status(200)
                    .message("Top spenders retrieved successfully")
                    .data(topSpenders)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ResponseData.<List<CustomerLoyaltyDto>>builder()
                            .status(500)
                            .message("Error retrieving top spenders: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/loyalty/inactive-customers")
    @Operation(summary = "Get inactive customers", 
               description = "Get customers who haven't purchased in specified days")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ResponseData<List<CustomerLoyaltyDto>>> getInactiveCustomers(
            @Parameter(description = "Days of inactivity") @RequestParam(defaultValue = "90") int days) {
        try {
            List<CustomerLoyaltyDto> inactiveCustomers = loyaltyService.getInactiveCustomers(days);
            return ResponseEntity.ok(ResponseData.<List<CustomerLoyaltyDto>>builder()
                    .status(200)
                    .message("Inactive customers retrieved successfully")
                    .data(inactiveCustomers)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ResponseData.<List<CustomerLoyaltyDto>>builder()
                            .status(500)
                            .message("Error retrieving inactive customers: " + e.getMessage())
                            .build());
        }
    }

    // ===== CUSTOMER CARE TASKS =====

    @PostMapping("/tasks")
    @Operation(summary = "Create customer care task", 
               description = "Create a new customer care task")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES')")
    public ResponseEntity<ResponseData<CustomerCareTaskDto>> createTask(
            @RequestBody CustomerCareTaskDto taskDto) {
        try {
            CustomerCareTaskDto task = taskService.createTask(taskDto);
            return ResponseEntity.ok(ResponseData.<CustomerCareTaskDto>builder()
                    .status(200)
                    .message("Customer care task created successfully")
                    .data(task)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ResponseData.<CustomerCareTaskDto>builder()
                            .status(400)
                            .message("Error creating task: " + e.getMessage())
                            .build());
        }
    }

    @PutMapping("/tasks/{taskId}")
    @Operation(summary = "Update customer care task", 
               description = "Update an existing customer care task")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES')")
    public ResponseEntity<ResponseData<CustomerCareTaskDto>> updateTask(
            @Parameter(description = "Task ID") @PathVariable Long taskId,
            @RequestBody CustomerCareTaskDto taskDto) {
        try {
            CustomerCareTaskDto task = taskService.updateTask(taskId, taskDto);
            return ResponseEntity.ok(ResponseData.<CustomerCareTaskDto>builder()
                    .status(200)
                    .message("Customer care task updated successfully")
                    .data(task)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ResponseData.<CustomerCareTaskDto>builder()
                            .status(400)
                            .message("Error updating task: " + e.getMessage())
                            .build());
        }
    }

    @PostMapping("/tasks/{taskId}/complete")
    @Operation(summary = "Complete customer care task", 
               description = "Mark a customer care task as completed")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES')")
    public ResponseEntity<ResponseData<CustomerCareTaskDto>> completeTask(
            @Parameter(description = "Task ID") @PathVariable Long taskId,
            @Parameter(description = "Completion notes") @RequestParam(required = false) String notes) {
        try {
            CustomerCareTaskDto task = taskService.completeTask(taskId, notes);
            return ResponseEntity.ok(ResponseData.<CustomerCareTaskDto>builder()
                    .status(200)
                    .message("Customer care task completed successfully")
                    .data(task)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ResponseData.<CustomerCareTaskDto>builder()
                            .status(400)
                            .message("Error completing task: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/tasks/{taskId}")
    @Operation(summary = "Get customer care task", 
               description = "Get details of a specific customer care task")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES')")
    public ResponseEntity<ResponseData<CustomerCareTaskDto>> getTask(
            @Parameter(description = "Task ID") @PathVariable Long taskId) {
        try {
            CustomerCareTaskDto task = taskService.getTaskById(taskId);
            return ResponseEntity.ok(ResponseData.<CustomerCareTaskDto>builder()
                    .status(200)
                    .message("Customer care task retrieved successfully")
                    .data(task)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ResponseData.<CustomerCareTaskDto>builder()
                            .status(400)
                            .message("Error retrieving task: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/tasks/assigned/{userId}")
    @Operation(summary = "Get tasks assigned to user", 
               description = "Get customer care tasks assigned to a specific user")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES')")
    public ResponseEntity<ResponseData<Page<CustomerCareTaskDto>>> getTasksByUser(
            @Parameter(description = "User ID") @PathVariable Long userId,
            @Parameter(description = "Page number") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<CustomerCareTaskDto> tasks = taskService.getTasksByAssignedUser(userId, pageable);
            return ResponseEntity.ok(ResponseData.<Page<CustomerCareTaskDto>>builder()
                    .status(200)
                    .message("Tasks retrieved successfully")
                    .data(tasks)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ResponseData.<Page<CustomerCareTaskDto>>builder()
                            .status(500)
                            .message("Error retrieving tasks: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/tasks/customer/{customerId}")
    @Operation(summary = "Get tasks for customer", 
               description = "Get customer care tasks for a specific customer")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES')")
    public ResponseEntity<ResponseData<Page<CustomerCareTaskDto>>> getTasksByCustomer(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Page number") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<CustomerCareTaskDto> tasks = taskService.getTasksByCustomer(customerId, pageable);
            return ResponseEntity.ok(ResponseData.<Page<CustomerCareTaskDto>>builder()
                    .status(200)
                    .message("Customer tasks retrieved successfully")
                    .data(tasks)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ResponseData.<Page<CustomerCareTaskDto>>builder()
                            .status(500)
                            .message("Error retrieving customer tasks: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/tasks/overdue")
    @Operation(summary = "Get overdue tasks", 
               description = "Get all overdue customer care tasks")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ResponseData<List<CustomerCareTaskDto>>> getOverdueTasks() {
        try {
            List<CustomerCareTaskDto> overdueTasks = taskService.getOverdueTasks();
            return ResponseEntity.ok(ResponseData.<List<CustomerCareTaskDto>>builder()
                    .status(200)
                    .message("Overdue tasks retrieved successfully")
                    .data(overdueTasks)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ResponseData.<List<CustomerCareTaskDto>>builder()
                            .status(500)
                            .message("Error retrieving overdue tasks: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/tasks/due-soon")
    @Operation(summary = "Get tasks due soon", 
               description = "Get customer care tasks due within specified hours")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'SALES')")
    public ResponseEntity<ResponseData<List<CustomerCareTaskDto>>> getTasksDueSoon(
            @Parameter(description = "Hours until due") @RequestParam(defaultValue = "24") int hours) {
        try {
            List<CustomerCareTaskDto> tasks = taskService.getTasksDueSoon(hours);
            return ResponseEntity.ok(ResponseData.<List<CustomerCareTaskDto>>builder()
                    .status(200)
                    .message("Tasks due soon retrieved successfully")
                    .data(tasks)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ResponseData.<List<CustomerCareTaskDto>>builder()
                            .status(500)
                            .message("Error retrieving tasks due soon: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/tasks/high-priority")
    @Operation(summary = "Get high priority tasks", 
               description = "Get high priority and urgent customer care tasks")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ResponseData<List<CustomerCareTaskDto>>> getHighPriorityTasks() {
        try {
            List<CustomerCareTaskDto> tasks = taskService.getHighPriorityTasks();
            return ResponseEntity.ok(ResponseData.<List<CustomerCareTaskDto>>builder()
                    .status(200)
                    .message("High priority tasks retrieved successfully")
                    .data(tasks)
                    .build());
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(ResponseData.<List<CustomerCareTaskDto>>builder()
                            .status(500)
                            .message("Error retrieving high priority tasks: " + e.getMessage())
                            .build());
        }
    }

    @DeleteMapping("/tasks/{taskId}")
    @Operation(summary = "Delete customer care task", 
               description = "Delete a customer care task")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ResponseData<Void>> deleteTask(
            @Parameter(description = "Task ID") @PathVariable Long taskId) {
        try {
            taskService.deleteTask(taskId);
            return ResponseEntity.ok(ResponseData.<Void>builder()
                    .status(200)
                    .message("Customer care task deleted successfully")
                    .build());
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(ResponseData.<Void>builder()
                            .status(400)
                            .message("Error deleting task: " + e.getMessage())
                            .build());
        }
    }
}
