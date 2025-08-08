package com.example.Backend.services;

import com.example.Backend.dtos.warranty.WarrantyClaimCreateDTO;
import com.example.Backend.dtos.warranty.WarrantyClaimResponseDTO;
import com.example.Backend.exceptions.UserException;
import com.example.Backend.models.*;
import com.example.Backend.repositorys.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class WarrantyClaimService {

    private final WarrantyClaimRepository warrantyClaimRepository;
    private final WarrantyRepository warrantyRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String CLAIM_CACHE_PREFIX = "warranty_claim:";
    private static final long CACHE_TTL = 1; // 1 hour

    public WarrantyClaimResponseDTO createClaim(WarrantyClaimCreateDTO createDTO, Long submittedById) {
        log.info("Creating warranty claim for warranty ID: {}", createDTO.getWarrantyId());

        // Validate warranty exists and is active
        Warranty warranty = warrantyRepository.findById(createDTO.getWarrantyId())
                .orElseThrow(() -> new UserException("Warranty not found with ID: " + createDTO.getWarrantyId()));

        if (!warranty.isActive()) {
            throw new UserException("Warranty is not active or has expired");
        }

        // Validate customer exists
        Customer customer = customerRepository.findById(createDTO.getCustomerId())
                .orElseThrow(() -> new UserException("Customer not found with ID: " + createDTO.getCustomerId()));

        // Validate customer matches warranty
        if (!warranty.getCustomer().getId().equals(customer.getId())) {
            throw new UserException("Customer does not match warranty owner");
        }

        // Validate submitted by user
        User submittedBy = userRepository.findById(submittedById)
                .orElseThrow(() -> new UserException("User not found with ID: " + submittedById));

        // Validate assigned technician if provided
        User assignedTechnician = null;
        if (createDTO.getAssignedTechnicianId() != null) {
            assignedTechnician = userRepository.findById(createDTO.getAssignedTechnicianId())
                    .orElseThrow(() -> new UserException("Technician not found with ID: " + createDTO.getAssignedTechnicianId()));
        }

        // Generate claim number
        String claimNumber = generateClaimNumber();

        WarrantyClaim claim = WarrantyClaim.builder()
                .claimNumber(claimNumber)
                .warranty(warranty)
                .customer(customer)
                .issueDescription(createDTO.getIssueDescription())
                .detailedDescription(createDTO.getDetailedDescription())
                .type(createDTO.getType())
                .priority(createDTO.getPriority() != null ? createDTO.getPriority() : WarrantyClaim.Priority.MEDIUM)
                .estimatedCost(createDTO.getEstimatedCost())
                .technicianNotes(createDTO.getTechnicianNotes())
                .submittedBy(submittedBy)
                .assignedTechnician(assignedTechnician)
                .submittedAt(LocalDateTime.now())
                .status(WarrantyClaim.ClaimStatus.SUBMITTED)
                .build();

        WarrantyClaim savedClaim = warrantyClaimRepository.save(claim);

        // Cache the claim
        cacheClaim(savedClaim);

        log.info("Warranty claim created successfully with number: {}", claimNumber);
        return convertToResponseDTO(savedClaim);
    }

    public WarrantyClaimResponseDTO updateClaimStatus(Long id, WarrantyClaim.ClaimStatus status,
                                                    String notes, Long reviewedById) {
        log.info("Updating warranty claim status for ID: {} to {}", id, status);

        WarrantyClaim claim = warrantyClaimRepository.findById(id)
                .orElseThrow(() -> new UserException("Warranty claim not found with ID: " + id));

        User reviewedBy = userRepository.findById(reviewedById)
                .orElseThrow(() -> new UserException("User not found with ID: " + reviewedById));

        WarrantyClaim.ClaimStatus previousStatus = claim.getStatus();
        claim.setStatus(status);
        claim.setReviewedBy(reviewedBy);

        // Update timestamps based on status
        LocalDateTime now = LocalDateTime.now();
        switch (status) {
            case UNDER_REVIEW:
                if (previousStatus == WarrantyClaim.ClaimStatus.SUBMITTED) {
                    claim.setReviewedAt(now);
                }
                break;
            case APPROVED:
                claim.setApprovedAt(now);
                break;
            case COMPLETED:
                claim.setCompletedAt(now);
                break;
            case REJECTED:
                claim.setRejectedAt(now);
                if (notes != null) {
                    claim.setRejectionReason(notes);
                }
                break;
        }

        // Update technician notes
        if (notes != null && !notes.trim().isEmpty()) {
            String currentNotes = claim.getTechnicianNotes() != null ? claim.getTechnicianNotes() : "";
            claim.setTechnicianNotes(currentNotes + "\n" + now.format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"))
                    + " - " + reviewedBy.getFullName() + ": " + notes);
        }

        WarrantyClaim updatedClaim = warrantyClaimRepository.save(claim);

        // Update cache
        cacheClaim(updatedClaim);

        log.info("Warranty claim status updated successfully for ID: {}", id);
        return convertToResponseDTO(updatedClaim);
    }

    public WarrantyClaimResponseDTO assignTechnician(Long id, Long technicianId) {
        log.info("Assigning technician {} to warranty claim {}", technicianId, id);

        WarrantyClaim claim = warrantyClaimRepository.findById(id)
                .orElseThrow(() -> new UserException("Warranty claim not found with ID: " + id));

        User technician = userRepository.findById(technicianId)
                .orElseThrow(() -> new UserException("Technician not found with ID: " + technicianId));

        claim.setAssignedTechnician(technician);

        if (claim.getStatus() == WarrantyClaim.ClaimStatus.APPROVED) {
            claim.setStatus(WarrantyClaim.ClaimStatus.IN_PROGRESS);
        }

        WarrantyClaim updatedClaim = warrantyClaimRepository.save(claim);

        // Update cache
        cacheClaim(updatedClaim);

        log.info("Technician assigned successfully to warranty claim ID: {}", id);
        return convertToResponseDTO(updatedClaim);
    }

    public WarrantyClaimResponseDTO updateActualCost(Long id, BigDecimal actualCost, String resolution) {
        log.info("Updating actual cost for warranty claim ID: {} to {}", id, actualCost);

        WarrantyClaim claim = warrantyClaimRepository.findById(id)
                .orElseThrow(() -> new UserException("Warranty claim not found with ID: " + id));

        claim.setActualCost(actualCost);
        if (resolution != null) {
            claim.setResolution(resolution);
        }

        WarrantyClaim updatedClaim = warrantyClaimRepository.save(claim);

        // Update cache
        cacheClaim(updatedClaim);

        log.info("Actual cost updated successfully for warranty claim ID: {}", id);
        return convertToResponseDTO(updatedClaim);
    }

    @Transactional(readOnly = true)
    public WarrantyClaimResponseDTO getClaimById(Long id) {
        // Try to get from cache first
        WarrantyClaimResponseDTO cachedClaim = getCachedClaim(id);
        if (cachedClaim != null) {
            return cachedClaim;
        }

        WarrantyClaim claim = warrantyClaimRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new UserException("Warranty claim not found with ID: " + id));

        WarrantyClaimResponseDTO responseDTO = convertToResponseDTO(claim);

        // Cache the result
        cacheClaimResponse(id, responseDTO);

        return responseDTO;
    }

    @Transactional(readOnly = true)
    public Page<WarrantyClaimResponseDTO> searchClaims(String keyword, Pageable pageable) {
        Page<WarrantyClaim> claims = warrantyClaimRepository.searchClaims(keyword, pageable);
        return claims.map(this::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public Page<WarrantyClaimResponseDTO> getClaimsByCustomer(Long customerId, Pageable pageable) {
        Page<WarrantyClaim> claims = warrantyClaimRepository.findByCustomerId(customerId, pageable);
        return claims.map(this::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public Page<WarrantyClaimResponseDTO> getClaimsByTechnician(Long technicianId, Pageable pageable) {
        Page<WarrantyClaim> claims = warrantyClaimRepository.findByAssignedTechnicianId(technicianId, pageable);
        return claims.map(this::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public Page<WarrantyClaimResponseDTO> getClaimsByStatus(WarrantyClaim.ClaimStatus status, Pageable pageable) {
        Page<WarrantyClaim> claims = warrantyClaimRepository.findByStatus(status, pageable);
        return claims.map(this::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<WarrantyClaimResponseDTO> getUrgentClaims() {
        List<WarrantyClaim> claims = warrantyClaimRepository.findUrgentClaims();
        return claims.stream().map(this::convertToResponseDTO).toList();
    }

    private String generateClaimNumber() {
        String prefix = "WTC";
        String datePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomPart = String.format("%04d", (int) (Math.random() * 10000));

        String claimNumber;
        do {
            claimNumber = prefix + datePart + randomPart;
            randomPart = String.format("%04d", (int) (Math.random() * 10000));
        } while (warrantyClaimRepository.existsByClaimNumber(claimNumber));

        return claimNumber;
    }

    private WarrantyClaimResponseDTO convertToResponseDTO(WarrantyClaim claim) {
        return WarrantyClaimResponseDTO.builder()
                .id(claim.getId())
                .claimNumber(claim.getClaimNumber())
                .warrantyId(claim.getWarranty().getId())
                .warrantyNumber(claim.getWarranty().getWarrantyNumber())
                .customerId(claim.getCustomer().getId())
                .customerName(claim.getCustomer().getFirstName() + " " + claim.getCustomer().getLastName())
                .customerPhone(claim.getCustomer().getPhoneNumber())
                .productName(claim.getWarranty().getProduct().getName())
                .productSku(claim.getWarranty().getProduct().getSku())
                .issueDescription(claim.getIssueDescription())
                .detailedDescription(claim.getDetailedDescription())
                .status(claim.getStatus())
                .type(claim.getType())
                .priority(claim.getPriority())
                .estimatedCost(claim.getEstimatedCost())
                .actualCost(claim.getActualCost())
                .resolution(claim.getResolution())
                .technicianNotes(claim.getTechnicianNotes())
                .submittedAt(claim.getSubmittedAt())
                .reviewedAt(claim.getReviewedAt())
                .approvedAt(claim.getApprovedAt())
                .completedAt(claim.getCompletedAt())
                .rejectedAt(claim.getRejectedAt())
                .rejectionReason(claim.getRejectionReason())
                .submittedById(claim.getSubmittedBy() != null ? claim.getSubmittedBy().getId() : null)
                .submittedByName(claim.getSubmittedBy() != null ? claim.getSubmittedBy().getFullName() : null)
                .reviewedById(claim.getReviewedBy() != null ? claim.getReviewedBy().getId() : null)
                .reviewedByName(claim.getReviewedBy() != null ? claim.getReviewedBy().getFullName() : null)
                .assignedTechnicianId(claim.getAssignedTechnician() != null ? claim.getAssignedTechnician().getId() : null)
                .assignedTechnicianName(claim.getAssignedTechnician() != null ? claim.getAssignedTechnician().getFullName() : null)
                .createdAt(claim.getCreatedAt())
                .updatedAt(claim.getUpdatedAt())
                .isActive(claim.isActive())
                .isCompleted(claim.isCompleted())
                .build();
    }

    // Cache methods
    private void cacheClaim(WarrantyClaim claim) {
        String key = CLAIM_CACHE_PREFIX + claim.getId();
        redisTemplate.opsForValue().set(key, convertToResponseDTO(claim), CACHE_TTL, TimeUnit.HOURS);
    }

    private void cacheClaimResponse(Long id, WarrantyClaimResponseDTO responseDTO) {
        String key = CLAIM_CACHE_PREFIX + id;
        redisTemplate.opsForValue().set(key, responseDTO, CACHE_TTL, TimeUnit.HOURS);
    }

    private WarrantyClaimResponseDTO getCachedClaim(Long id) {
        String key = CLAIM_CACHE_PREFIX + id;
        return (WarrantyClaimResponseDTO) redisTemplate.opsForValue().get(key);
    }
}
