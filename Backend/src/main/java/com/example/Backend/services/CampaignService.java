package com.example.Backend.services;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Backend.dtos.campaign.CampaignRequest;
import com.example.Backend.dtos.campaign.CampaignResponse;
import com.example.Backend.exceptions.ResourceNotFoundException;
import com.example.Backend.models.Campaign;
import com.example.Backend.models.User;
import com.example.Backend.repositorys.CampaignRepository;
import com.example.Backend.repositorys.UserRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class CampaignService {

    private final CampaignRepository campaignRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final CustomerService customerService;

    public CampaignResponse createCampaign(CampaignRequest request, Long userId) {
        log.info("Creating campaign: {}", request.getName());

        User createdBy = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        Campaign campaign = Campaign.builder()
                .name(request.getName())
                .type(request.getType())
                .description(request.getDescription())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .budget(request.getBudget())
                .audienceTags(request.getAudienceTags())
                .emailSubject(request.getEmailSubject())
                .emailContent(request.getEmailContent())
                .status(Campaign.CampaignStatus.DRAFT)
                .createdBy(createdBy)
                .build();

        Campaign savedCampaign = campaignRepository.save(campaign);
        log.info("Campaign created successfully with id: {}", savedCampaign.getId());

        return mapToResponse(savedCampaign);
    }

    public CampaignResponse updateCampaign(Long id, CampaignRequest request) {
        log.info("Updating campaign with id: {}", id);

        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + id));

        campaign.setName(request.getName());
        campaign.setType(request.getType());
        campaign.setDescription(request.getDescription());
        campaign.setStartDate(request.getStartDate());
        campaign.setEndDate(request.getEndDate());
        campaign.setBudget(request.getBudget());
        campaign.setAudienceTags(request.getAudienceTags());
        campaign.setEmailSubject(request.getEmailSubject());
        campaign.setEmailContent(request.getEmailContent());

        Campaign updatedCampaign = campaignRepository.save(campaign);
        log.info("Campaign updated successfully");

        return mapToResponse(updatedCampaign);
    }

    @Transactional(readOnly = true)
    public CampaignResponse getCampaignById(Long id) {
        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + id));
        return mapToResponse(campaign);
    }

    @Transactional(readOnly = true)
    public Page<CampaignResponse> getAllCampaigns(Pageable pageable) {
        Page<Campaign> campaigns = campaignRepository.findAll(pageable);
        return campaigns.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public List<CampaignResponse> getCampaignsByStatus(String status) {
        Campaign.CampaignStatus campaignStatus = Campaign.CampaignStatus.valueOf(status.toUpperCase());
        List<Campaign> campaigns = campaignRepository.findByStatus(campaignStatus);
        return campaigns.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CampaignResponse> getCampaignsByType(String type) {
        Campaign.CampaignType campaignType = Campaign.CampaignType.valueOf(type.toUpperCase());
        List<Campaign> campaigns = campaignRepository.findByType(campaignType);
        return campaigns.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<CampaignResponse> getActiveCampaigns() {
        List<Campaign> campaigns = campaignRepository.findByStatus(
                Campaign.CampaignStatus.ACTIVE);
        return campaigns.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public void startCampaign(Long id) {
        log.info("Starting campaign with id: {}", id);

        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + id));

        if (campaign.getStatus() != Campaign.CampaignStatus.DRAFT) {
            throw new IllegalStateException("Only draft campaigns can be started");
        }

        campaign.setStatus(Campaign.CampaignStatus.ACTIVE);
        campaign.setStartDate(LocalDateTime.now().toLocalDate());
        campaignRepository.save(campaign);

        log.info("Campaign started successfully");
    }

    public void pauseCampaign(Long id) {
        log.info("Pausing campaign with id: {}", id);

        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + id));

        if (campaign.getStatus() != Campaign.CampaignStatus.ACTIVE) {
            throw new IllegalStateException("Only active campaigns can be paused");
        }

        campaign.setStatus(Campaign.CampaignStatus.PAUSED);
        campaignRepository.save(campaign);

        log.info("Campaign paused successfully");
    }

    public void completeCampaign(Long id) {
        log.info("Completing campaign with id: {}", id);

        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + id));

        campaign.setStatus(Campaign.CampaignStatus.COMPLETED);
        campaign.setEndDate(LocalDateTime.now().toLocalDate());
        campaignRepository.save(campaign);

        log.info("Campaign completed successfully");
    }

    public void cancelCampaign(Long id) {
        log.info("Cancelling campaign with id: {}", id);

        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + id));

        campaign.setStatus(Campaign.CampaignStatus.CANCELLED);
        campaignRepository.save(campaign);

        log.info("Campaign cancelled successfully");
    }


    private CampaignResponse mapToResponse(Campaign campaign) {
        return CampaignResponse.builder()
                .id(campaign.getId())
                .name(campaign.getName())
                .type(campaign.getType())
                .description(campaign.getDescription())
                .status(campaign.getStatus())
                .startDate(campaign.getStartDate())
                .endDate(campaign.getEndDate())
                .budget(campaign.getBudget())
                .isActive(campaign.isActive())
                .createdById(campaign.getCreatedBy().getId())
                .createdByName(campaign.getCreatedBy().getFullName())
                .createdAt(campaign.getCreatedAt())
                .updatedAt(campaign.getUpdatedAt())
                .audienceTags(campaign.getAudienceTags())
                .emailSubject(campaign.getEmailSubject())
                .emailContent(campaign.getEmailContent())
                .lastSentAt(campaign.getLastSentAt())
                .sentCount(campaign.getSentCount())
                .failedCount(campaign.getFailedCount())
                .build();
    }

    public CampaignStatistics getCampaignStatistics() {
        log.info("Fetching campaign statistics");

        long totalCampaigns = campaignRepository.count();
        long activeCampaigns = campaignRepository.countByStatus(Campaign.CampaignStatus.ACTIVE);
        long completedCampaigns = campaignRepository.countByStatus(Campaign.CampaignStatus.COMPLETED);
        long cancelledCampaigns = campaignRepository.countByStatus(Campaign.CampaignStatus.CANCELLED);

        return CampaignStatistics.builder()
                .totalCampaigns(totalCampaigns)
                .activeCampaigns(activeCampaigns)
                .completedCampaigns(completedCampaigns)
                .cancelledCampaigns(cancelledCampaigns)
                .build();
    }

    public Page<CampaignResponse> searchCampaigns(String keyword, Pageable pageable) {
        log.info("Searching campaigns with keyword: {}", keyword);
        Page<Campaign> campaigns = campaignRepository.searchCampaigns(keyword, pageable);
        return campaigns.map(this::mapToResponse);
    }

    public CampaignPerformance getCampaignPerformance(Long id) {
        log.info("Fetching performance for campaign with id: {}", id);

        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + id));

        // Calculate real metrics
        long sentCount = campaign.getSentCount() != null ? campaign.getSentCount() : 0L;
        long failedCount = campaign.getFailedCount() != null ? campaign.getFailedCount() : 0L;
        
        double conversionRate = sentCount > 0 ? (double) (sentCount - failedCount) / sentCount * 100 : 0.0;

        return CampaignPerformance.builder()
                .totalTargets(0L) // No longer using CampaignTarget
                .activeTargets(sentCount)
                .completedTargets(sentCount - failedCount)
                .cancelledTargets(failedCount)
                .conversionRate(conversionRate)
                .totalRevenue(0.0) // TODO: Calculate from actual orders
                .build();
    }

    public void sendCampaign(Long id) {
        log.info("Sending campaign with id: {}", id);

        Campaign campaign = campaignRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Campaign not found with id: " + id));

        if (campaign.getStatus() != Campaign.CampaignStatus.ACTIVE) {
            throw new IllegalStateException("Only active campaigns can be sent");
        }

        if (campaign.getAudienceTags() == null || campaign.getAudienceTags().trim().isEmpty()) {
            throw new IllegalStateException("Campaign must have audience tags to send");
        }

        if (campaign.getEmailSubject() == null || campaign.getEmailContent() == null) {
            throw new IllegalStateException("Campaign must have email subject and content to send");
        }

        // Parse audience tags
        java.util.Set<String> tagNames = java.util.Arrays.stream(campaign.getAudienceTags().split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(java.util.stream.Collectors.toSet());

        // Get customers by tags
        Page<com.example.Backend.dtos.customer.CustomerResponseDTO> customers = 
                customerService.searchCustomersByTags(tagNames, 
                        org.springframework.data.domain.PageRequest.of(0, 200));

        long sentCount = 0L;
        long failedCount = 0L;

        // Send emails
        for (com.example.Backend.dtos.customer.CustomerResponseDTO customer : customers) {
            if (customer.getEmail() != null && !customer.getEmail().isBlank()) {
                try {
                    emailService.sendPromotionEmail(
                            customer.getEmail(), 
                            customer.getFullName(), 
                            campaign.getEmailSubject(), 
                            campaign.getEmailContent()
                    );
                    sentCount++;
                    
                    // Rate limiting
                    try { Thread.sleep(100); } catch (InterruptedException ignored) {}
                } catch (Exception e) {
                    log.warn("Failed to send email to {}: {}", customer.getEmail(), e.getMessage());
                    failedCount++;
                }
            }
        }

        // Update campaign metrics
        campaign.setLastSentAt(java.time.LocalDateTime.now());
        campaign.setSentCount((campaign.getSentCount() != null ? campaign.getSentCount() : 0L) + sentCount);
        campaign.setFailedCount((campaign.getFailedCount() != null ? campaign.getFailedCount() : 0L) + failedCount);
        campaignRepository.save(campaign);

        log.info("Campaign sent successfully. Sent: {}, Failed: {}", sentCount, failedCount);
    }

    @lombok.Data
    @lombok.Builder
    public static class CampaignTargetResponse {
        private Long customerId;
        private String customerName;
        private String customerPhone;
        private String customerEmail;
        private Object customerTier;
        private LocalDateTime addedAt;
    }

    @lombok.Data
    @lombok.Builder
    public static class CampaignStatistics {
        private long totalCampaigns;
        private long activeCampaigns;
        private long completedCampaigns;
        private long cancelledCampaigns;
    }

    @lombok.Data
    @lombok.Builder
    public static class CampaignPerformance {
        private long totalTargets;
        private long activeTargets;
        private long completedTargets;
        private long cancelledTargets;
        private double conversionRate;
        private double totalRevenue;
    }
}
