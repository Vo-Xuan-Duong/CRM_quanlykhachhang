package com.example.Backend.controllers;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.customer.CustomerCreateDTO;
import com.example.Backend.dtos.customer.CustomerResponseDTO;
import com.example.Backend.dtos.customer.CustomerUpdateDTO;
import com.example.Backend.models.Customer;
import com.example.Backend.services.CustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/customers")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Customer Management", description = "APIs for managing customers in mobile store CRM")
public class CustomerController {

    private final CustomerService customerService;

    @PostMapping
    @Operation(summary = "Create new customer", description = "Create a new customer in the system")
    @PreAuthorize("hasAuthority('CUSTOMER_CREATE')")
    public ResponseEntity<ResponseData<CustomerResponseDTO>> createCustomer(
            @Valid @RequestBody CustomerCreateDTO createDTO) {
        log.info("Creating new customer with phone: {}", createDTO.getPhoneNumber());

        CustomerResponseDTO customer = customerService.createCustomer(createDTO);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ResponseData.<CustomerResponseDTO>builder()
                        .status(HttpStatus.CREATED.value())
                        .message("Customer created successfully")
                        .data(customer)
                        .build());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get customer by ID", description = "Retrieve customer information by ID")
    @PreAuthorize("hasAuthority('CUSTOMER_READ')")
    public ResponseEntity<ResponseData<CustomerResponseDTO>> getCustomerById(
            @Parameter(description = "Customer ID") @PathVariable Long id) {
        log.info("Getting customer with ID: {}", id);

        CustomerResponseDTO customer = customerService.getCustomerById(id);

        return ResponseEntity.ok(ResponseData.<CustomerResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Customer retrieved successfully")
                .data(customer)
                .build());
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update customer", description = "Update customer information")
    @PreAuthorize("hasAuthority('CUSTOMER_UPDATE')")
    public ResponseEntity<ResponseData<CustomerResponseDTO>> updateCustomer(
            @Parameter(description = "Customer ID") @PathVariable Long id,
            @Valid @RequestBody CustomerUpdateDTO updateDTO) {
        log.info("Updating customer with ID: {}", id);

        CustomerResponseDTO customer = customerService.updateCustomer(id, updateDTO);

        return ResponseEntity.ok(ResponseData.<CustomerResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Customer updated successfully")
                .data(customer)
                .build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete customer", description = "Delete customer from the system")
    @PreAuthorize("hasAuthority('CUSTOMER_DELETE')")
    public ResponseEntity<ResponseData<Void>> deleteCustomer(
            @Parameter(description = "Customer ID") @PathVariable Long id) {
        log.info("Deleting customer with ID: {}", id);

        customerService.deleteCustomer(id);

        return ResponseEntity.ok(ResponseData.<Void>builder()
                .status(HttpStatus.OK.value())
                .message("Customer deleted successfully")
                .build());
    }

    @GetMapping("/search")
    @Operation(summary = "Search customers", description = "Search customers by keyword")
    @PreAuthorize("hasAuthority('CUSTOMER_READ')")
    public ResponseEntity<ResponseData<Page<CustomerResponseDTO>>> searchCustomers(
            @Parameter(description = "Search keyword") @RequestParam(required = false) String keyword,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Sort field") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc") ?
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<CustomerResponseDTO> customers = customerService.searchCustomers(keyword, pageable);

        return ResponseEntity.ok(ResponseData.<Page<CustomerResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Customers retrieved successfully")
                .data(customers)
                .build());
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get customers by status", description = "Retrieve customers by status")
    @PreAuthorize("hasAuthority('CUSTOMER_READ')")
    public ResponseEntity<ResponseData<Page<CustomerResponseDTO>>> getCustomersByStatus(
            @Parameter(description = "Customer status") @PathVariable Customer.CustomerStatus status,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<CustomerResponseDTO> customers = customerService.getCustomersByStatus(status, pageable);

        return ResponseEntity.ok(ResponseData.<Page<CustomerResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Customers retrieved successfully")
                .data(customers)
                .build());
    }

    @GetMapping("/new")
    @Operation(summary = "Get new customers", description = "Get customers created within date range")
    @PreAuthorize("hasAuthority('CUSTOMER_READ')")
    public ResponseEntity<ResponseData<List<CustomerResponseDTO>>> getNewCustomers(
            @Parameter(description = "Start date")
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @Parameter(description = "End date")
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        List<CustomerResponseDTO> customers = customerService.getNewCustomers(startDate, endDate);

        return ResponseEntity.ok(ResponseData.<List<CustomerResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("New customers retrieved successfully")
                .data(customers)
                .build());
    }
}
