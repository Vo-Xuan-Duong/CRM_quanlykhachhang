package com.example.Backend.controllers;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.customer.CustomerResponseDTO;
import com.example.Backend.models.EmailLog;
import com.example.Backend.repositorys.EmailLogRepository;
import com.example.Backend.services.CustomerService;
import com.example.Backend.services.EmailService;

import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/email")
@RequiredArgsConstructor
public class EmailController {

    private final EmailService emailService;
    private final CustomerService customerService;
    private final EmailLogRepository emailLogRepository;

    @Operation(summary = "List email logs")
    @GetMapping("/logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ResponseData<Page<EmailLog>>> logs(@RequestParam(required = false) String recipient,
            @PageableDefault(size = 10, sort = "createdAt") Pageable pageable) {
        Page<EmailLog> page = (recipient != null && !recipient.isBlank())
                ? emailLogRepository.findByRecipientOrderByCreatedAtDesc(recipient, pageable)
                : emailLogRepository.findAll(pageable);
        return ResponseEntity.ok(ResponseData.<Page<EmailLog>>builder().status(200).message("OK").data(page).build());
    }

    @Operation(summary = "Broadcast promotion by tags (batch async)")
    @PostMapping("/broadcast/by-tags")
    @PreAuthorize("hasRole('ADMIN') or hasRole('MANAGER')")
    public ResponseEntity<ResponseData<String>> broadcastByTags(@RequestParam("tags") String tags,
            @RequestParam("title") String title,
            @RequestParam("content") String content,
            @PageableDefault(size = 200) Pageable pageable) {
        java.util.Set<String> tagNames = java.util.Arrays.stream(tags.split(",")).map(String::trim)
                .filter(s -> !s.isEmpty()).collect(java.util.stream.Collectors.toSet());
        Page<CustomerResponseDTO> page = customerService.searchCustomersByTags(tagNames, pageable);
        page.forEach(c -> {
            if (c.getEmail() != null && !c.getEmail().isBlank()) {
                emailService.sendPromotionEmail(c.getEmail(), c.getFullName(), title, content);
                try { Thread.sleep(100); } catch (InterruptedException ignored) {}
            }
        });
        return ResponseEntity.ok(ResponseData.<String>builder().status(200).message("Broadcast triggered").data("OK").build());
    }
}


