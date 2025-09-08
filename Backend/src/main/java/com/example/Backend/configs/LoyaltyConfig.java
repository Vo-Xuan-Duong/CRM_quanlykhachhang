package com.example.Backend.configs;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

import lombok.Data;

@Configuration
@ConfigurationProperties(prefix = "loyalty")
@Data
public class LoyaltyConfig {

    // Earn policy: for every `perAmount` of currency, earn `points`
    private long earnPerAmount = 100000; // default 1 point per 100,000
    private int earnPoints = 1;

    // Redeem policy (informational; redeem logic may be enforced in POS)
    private long redeemPointValue = 1000; // 1 point = 1,000 currency units

    // Tier thresholds by points (inclusive)
    private int potentialThreshold = 100; // >= 100 points -> POTENTIAL
    private int vipThreshold = 1000; // >= 1000 points -> VIP
}


