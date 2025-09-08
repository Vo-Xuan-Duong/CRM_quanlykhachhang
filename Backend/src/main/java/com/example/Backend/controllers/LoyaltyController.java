package com.example.Backend.controllers;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.models.LoyaltyTransaction;
import com.example.Backend.services.LoyaltyService;

import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/loyalty")
@RequiredArgsConstructor
public class LoyaltyController {

    private final LoyaltyService loyaltyService;

    @Operation(summary = "Get loyalty balance")
    @GetMapping("/customers/{customerId}/balance")
    @PreAuthorize("hasAuthority('LOYALTY_VIEW')")
    public ResponseEntity<ResponseData<Integer>> getBalance(@PathVariable Long customerId) {
        Integer balance = loyaltyService.getBalance(customerId);
        return ResponseEntity.ok(ResponseData.<Integer>builder().status(200).message("OK").data(balance).build());
    }

    @Operation(summary = "Get loyalty history")
    @GetMapping("/customers/{customerId}/history")
    @PreAuthorize("hasAuthority('LOYALTY_VIEW')")
    public ResponseEntity<ResponseData<Page<LoyaltyTransaction>>> getHistory(@PathVariable Long customerId,
            @PageableDefault(size = 10, sort = "createdAt") Pageable pageable) {
        Page<LoyaltyTransaction> history = loyaltyService.getHistory(customerId, pageable);
        return ResponseEntity.ok(ResponseData.<Page<LoyaltyTransaction>>builder().status(200).message("OK").data(history).build());
    }

    @Operation(summary = "Earn points for customer")
    @PatchMapping("/customers/{customerId}/earn")
    @PreAuthorize("hasAuthority('LOYALTY_POINTS_ADJUST')")
    public ResponseEntity<ResponseData<Integer>> earn(@PathVariable Long customerId,
            @RequestParam int points,
            @RequestParam(required = false) String reference) {
        Integer balance = loyaltyService.earn(customerId, points, reference);
        return ResponseEntity.ok(ResponseData.<Integer>builder().status(200).message("OK").data(balance).build());
    }

    @Operation(summary = "Redeem points for customer")
    @PatchMapping("/customers/{customerId}/redeem")
    @PreAuthorize("hasAuthority('LOYALTY_POINTS_ADJUST')")
    public ResponseEntity<ResponseData<Integer>> redeem(@PathVariable Long customerId,
            @RequestParam int points,
            @RequestParam(required = false) String reference) {
        Integer balance = loyaltyService.redeem(customerId, points, reference);
        return ResponseEntity.ok(ResponseData.<Integer>builder().status(200).message("OK").data(balance).build());
    }
}


