package com.example.Backend.controllers;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.warranty.WarrantyClaimCreateDTO;
import com.example.Backend.dtos.warranty.WarrantyClaimResponseDTO;
import com.example.Backend.models.WarrantyClaim;
import com.example.Backend.services.WarrantyClaimService;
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

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/warranty-claims")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Warranty Claim Management", description = "APIs for managing warranty claims and repairs")
public class WarrantyClaimController {

    private final WarrantyClaimService warrantyClaimService;

    @PostMapping
    @Operation(summary = "Create warranty claim", description = "Submit a new warranty claim")
    @PreAuthorize("hasAuthority('WARRANTY_CLAIM_CREATE')")
    public ResponseEntity<ResponseData<WarrantyClaimResponseDTO>> createClaim(
            @Valid @RequestBody WarrantyClaimCreateDTO createDTO,
            Authentication authentication) {
        log.info("Creating warranty claim for warranty ID: {}", createDTO.getWarrantyId());

        Long currentUserId = getCurrentUserId(authentication);

        WarrantyClaimResponseDTO claim = warrantyClaimService.createClaim(createDTO, currentUserId);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ResponseData.<WarrantyClaimResponseDTO>builder()
                        .status(HttpStatus.CREATED.value())
                        .message("Warranty claim created successfully")
                        .data(claim)
                        .build());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get warranty claim by ID", description = "Retrieve warranty claim information by ID")
    @PreAuthorize("hasAuthority('WARRANTY_CLAIM_READ')")
    public ResponseEntity<ResponseData<WarrantyClaimResponseDTO>> getClaimById(
            @Parameter(description = "Warranty claim ID") @PathVariable Long id) {
        log.info("Getting warranty claim with ID: {}", id);

        WarrantyClaimResponseDTO claim = warrantyClaimService.getClaimById(id);

        return ResponseEntity.ok(ResponseData.<WarrantyClaimResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Warranty claim retrieved successfully")
                .data(claim)
                .build());
    }

    @PutMapping("/{id}/status")
    @Operation(summary = "Update claim status", description = "Update warranty claim status with notes")
    @PreAuthorize("hasAuthority('WARRANTY_CLAIM_UPDATE')")
    public ResponseEntity<ResponseData<WarrantyClaimResponseDTO>> updateClaimStatus(
            @Parameter(description = "Warranty claim ID") @PathVariable Long id,
            @Parameter(description = "New status") @RequestParam WarrantyClaim.ClaimStatus status,
            @Parameter(description = "Status update notes") @RequestParam(required = false) String notes,
            Authentication authentication) {

        log.info("Updating warranty claim status for ID: {} to {}", id, status);

        Long currentUserId = getCurrentUserId(authentication);

        WarrantyClaimResponseDTO claim = warrantyClaimService.updateClaimStatus(id, status, notes, currentUserId);

        return ResponseEntity.ok(ResponseData.<WarrantyClaimResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Warranty claim status updated successfully")
                .data(claim)
                .build());
    }

    @PutMapping("/{id}/technician")
    @Operation(summary = "Assign technician", description = "Assign a technician to warranty claim")
    @PreAuthorize("hasAuthority('WARRANTY_CLAIM_ASSIGN')")
    public ResponseEntity<ResponseData<WarrantyClaimResponseDTO>> assignTechnician(
            @Parameter(description = "Warranty claim ID") @PathVariable Long id,
            @Parameter(description = "Technician ID") @RequestParam Long technicianId) {

        log.info("Assigning technician {} to warranty claim {}", technicianId, id);

        WarrantyClaimResponseDTO claim = warrantyClaimService.assignTechnician(id, technicianId);

        return ResponseEntity.ok(ResponseData.<WarrantyClaimResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Technician assigned successfully")
                .data(claim)
                .build());
    }

    @PutMapping("/{id}/cost")
    @Operation(summary = "Update actual cost", description = "Update the actual repair cost and resolution")
    @PreAuthorize("hasAuthority('WARRANTY_CLAIM_UPDATE')")
    public ResponseEntity<ResponseData<WarrantyClaimResponseDTO>> updateActualCost(
            @Parameter(description = "Warranty claim ID") @PathVariable Long id,
            @Parameter(description = "Actual cost") @RequestParam BigDecimal actualCost,
            @Parameter(description = "Resolution details") @RequestParam(required = false) String resolution) {

        log.info("Updating actual cost for warranty claim ID: {} to {}", id, actualCost);

        WarrantyClaimResponseDTO claim = warrantyClaimService.updateActualCost(id, actualCost, resolution);

        return ResponseEntity.ok(ResponseData.<WarrantyClaimResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Actual cost updated successfully")
                .data(claim)
                .build());
    }

    @GetMapping("/search")
    @Operation(summary = "Search warranty claims", description = "Search warranty claims by keyword")
    @PreAuthorize("hasAuthority('WARRANTY_CLAIM_READ')")
    public ResponseEntity<ResponseData<Page<WarrantyClaimResponseDTO>>> searchClaims(
            @Parameter(description = "Search keyword") @RequestParam(required = false) String keyword,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Sort field") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc") ?
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<WarrantyClaimResponseDTO> claims = warrantyClaimService.searchClaims(keyword, pageable);

        return ResponseEntity.ok(ResponseData.<Page<WarrantyClaimResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Warranty claims retrieved successfully")
                .data(claims)
                .build());
    }

    @GetMapping("/customer/{customerId}")
    @Operation(summary = "Get claims by customer", description = "Get all warranty claims for a specific customer")
    @PreAuthorize("hasAuthority('WARRANTY_CLAIM_READ')")
    public ResponseEntity<ResponseData<Page<WarrantyClaimResponseDTO>>> getClaimsByCustomer(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<WarrantyClaimResponseDTO> claims = warrantyClaimService.getClaimsByCustomer(customerId, pageable);

        return ResponseEntity.ok(ResponseData.<Page<WarrantyClaimResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Customer warranty claims retrieved successfully")
                .data(claims)
                .build());
    }

    @GetMapping("/technician/{technicianId}")
    @Operation(summary = "Get claims by technician", description = "Get all warranty claims assigned to a specific technician")
    @PreAuthorize("hasAuthority('WARRANTY_CLAIM_READ')")
    public ResponseEntity<ResponseData<Page<WarrantyClaimResponseDTO>>> getClaimsByTechnician(
            @Parameter(description = "Technician ID") @PathVariable Long technicianId,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<WarrantyClaimResponseDTO> claims = warrantyClaimService.getClaimsByTechnician(technicianId, pageable);

        return ResponseEntity.ok(ResponseData.<Page<WarrantyClaimResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Technician warranty claims retrieved successfully")
                .data(claims)
                .build());
    }

    @GetMapping("/status/{status}")
    @Operation(summary = "Get claims by status", description = "Get warranty claims by status")
    @PreAuthorize("hasAuthority('WARRANTY_CLAIM_READ')")
    public ResponseEntity<ResponseData<Page<WarrantyClaimResponseDTO>>> getClaimsByStatus(
            @Parameter(description = "Claim status") @PathVariable WarrantyClaim.ClaimStatus status,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<WarrantyClaimResponseDTO> claims = warrantyClaimService.getClaimsByStatus(status, pageable);

        return ResponseEntity.ok(ResponseData.<Page<WarrantyClaimResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Warranty claims retrieved successfully")
                .data(claims)
                .build());
    }

    @GetMapping("/urgent")
    @Operation(summary = "Get urgent claims", description = "Get all urgent warranty claims")
    @PreAuthorize("hasAuthority('WARRANTY_CLAIM_READ')")
    public ResponseEntity<ResponseData<List<WarrantyClaimResponseDTO>>> getUrgentClaims() {

        List<WarrantyClaimResponseDTO> claims = warrantyClaimService.getUrgentClaims();

        return ResponseEntity.ok(ResponseData.<List<WarrantyClaimResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Urgent warranty claims retrieved successfully")
                .data(claims)
                .build());
    }

    private Long getCurrentUserId(Authentication authentication) {
        // Extract user ID from authentication context
        return 1L; // Placeholder
    }
}
