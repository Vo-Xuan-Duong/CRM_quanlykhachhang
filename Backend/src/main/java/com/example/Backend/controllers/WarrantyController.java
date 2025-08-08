package com.example.Backend.controllers;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.warranty.WarrantyCreateDTO;
import com.example.Backend.dtos.warranty.WarrantyResponseDTO;
import com.example.Backend.models.Warranty;
import com.example.Backend.services.WarrantyService;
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
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/warranties")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Warranty Management", description = "APIs for managing product warranties")
public class WarrantyController {

    private final WarrantyService warrantyService;

    @PostMapping
    @Operation(summary = "Create new warranty", description = "Create a new product warranty")
    @PreAuthorize("hasAuthority('WARRANTY_CREATE')")
    public ResponseEntity<ResponseData<WarrantyResponseDTO>> createWarranty(
            @Valid @RequestBody WarrantyCreateDTO createDTO,
            Authentication authentication) {
        log.info("Creating warranty for product ID: {}", createDTO.getProductId());

        // Get current user ID from authentication
        Long currentUserId = getCurrentUserId(authentication);

        WarrantyResponseDTO warranty = warrantyService.createWarranty(createDTO, currentUserId);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ResponseData.<WarrantyResponseDTO>builder()
                        .status(HttpStatus.CREATED.value())
                        .message("Warranty created successfully")
                        .data(warranty)
                        .build());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get warranty by ID", description = "Retrieve warranty information by ID")
    @PreAuthorize("hasAuthority('WARRANTY_READ')")
    public ResponseEntity<ResponseData<WarrantyResponseDTO>> getWarrantyById(
            @Parameter(description = "Warranty ID") @PathVariable Long id) {
        log.info("Getting warranty with ID: {}", id);

        WarrantyResponseDTO warranty = warrantyService.getWarrantyById(id);

        return ResponseEntity.ok(ResponseData.<WarrantyResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Warranty retrieved successfully")
                .data(warranty)
                .build());
    }

    @GetMapping("/number/{warrantyNumber}")
    @Operation(summary = "Get warranty by number", description = "Retrieve warranty information by warranty number")
    @PreAuthorize("hasAuthority('WARRANTY_READ')")
    public ResponseEntity<ResponseData<WarrantyResponseDTO>> getWarrantyByNumber(
            @Parameter(description = "Warranty number") @PathVariable String warrantyNumber) {
        log.info("Getting warranty with number: {}", warrantyNumber);

        WarrantyResponseDTO warranty = warrantyService.getWarrantyByNumber(warrantyNumber);

        return ResponseEntity.ok(ResponseData.<WarrantyResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Warranty retrieved successfully")
                .data(warranty)
                .build());
    }

    @GetMapping("/search")
    @Operation(summary = "Search warranties", description = "Search warranties by keyword")
    @PreAuthorize("hasAuthority('WARRANTY_READ')")
    public ResponseEntity<ResponseData<Page<WarrantyResponseDTO>>> searchWarranties(
            @Parameter(description = "Search keyword") @RequestParam(required = false) String keyword,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Sort field") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc") ?
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<WarrantyResponseDTO> warranties = warrantyService.searchWarranties(keyword, pageable);

        return ResponseEntity.ok(ResponseData.<Page<WarrantyResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Warranties retrieved successfully")
                .data(warranties)
                .build());
    }

    @GetMapping("/customer/{customerId}")
    @Operation(summary = "Get warranties by customer", description = "Get all warranties for a specific customer")
    @PreAuthorize("hasAuthority('WARRANTY_READ')")
    public ResponseEntity<ResponseData<Page<WarrantyResponseDTO>>> getWarrantiesByCustomer(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<WarrantyResponseDTO> warranties = warrantyService.getWarrantiesByCustomer(customerId, pageable);

        return ResponseEntity.ok(ResponseData.<Page<WarrantyResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Customer warranties retrieved successfully")
                .data(warranties)
                .build());
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get warranties by status", description = "Get warranties by status")
    @PreAuthorize("hasAuthority('WARRANTY_READ')")
    public ResponseEntity<ResponseData<Page<WarrantyResponseDTO>>> getWarrantiesByStatus(
            @Parameter(description = "Warranty status") @PathVariable Warranty.WarrantyStatus status,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<WarrantyResponseDTO> warranties = warrantyService.getWarrantiesByStatus(status, pageable);

        return ResponseEntity.ok(ResponseData.<Page<WarrantyResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Warranties retrieved successfully")
                .data(warranties)
                .build());
    }

    @GetMapping("/expiring")
    @Operation(summary = "Get expiring warranties", description = "Get warranties expiring within specified days")
    @PreAuthorize("hasAuthority('WARRANTY_READ')")
    public ResponseEntity<ResponseData<List<WarrantyResponseDTO>>> getExpiringWarranties(
            @Parameter(description = "Number of days") @RequestParam(defaultValue = "30") int days) {

        List<WarrantyResponseDTO> warranties = warrantyService.getExpiringWarranties(days);

        return ResponseEntity.ok(ResponseData.<List<WarrantyResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Expiring warranties retrieved successfully")
                .data(warranties)
                .build());
    }

    @GetMapping("/expired")
    @Operation(summary = "Get expired warranties", description = "Get all expired warranties")
    @PreAuthorize("hasAuthority('WARRANTY_READ')")
    public ResponseEntity<ResponseData<List<WarrantyResponseDTO>>> getExpiredWarranties() {

        List<WarrantyResponseDTO> warranties = warrantyService.getExpiredWarranties();

        return ResponseEntity.ok(ResponseData.<List<WarrantyResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Expired warranties retrieved successfully")
                .data(warranties)
                .build());
    }

    @PutMapping("/{id}/status")
    @Operation(summary = "Update warranty status", description = "Update warranty status with notes")
    @PreAuthorize("hasAuthority('WARRANTY_UPDATE')")
    public ResponseEntity<ResponseData<WarrantyResponseDTO>> updateWarrantyStatus(
            @Parameter(description = "Warranty ID") @PathVariable Long id,
            @Parameter(description = "New status") @RequestParam Warranty.WarrantyStatus status,
            @Parameter(description = "Status update notes") @RequestParam(required = false) String notes) {

        log.info("Updating warranty status for ID: {} to {}", id, status);

        WarrantyResponseDTO warranty = warrantyService.updateWarrantyStatus(id, status, notes);

        return ResponseEntity.ok(ResponseData.<WarrantyResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Warranty status updated successfully")
                .data(warranty)
                .build());
    }

    private Long getCurrentUserId(Authentication authentication) {
        // Extract user ID from authentication context
        // This would depend on your JWT implementation
        return 1L; // Placeholder - implement based on your auth system
    }
}
