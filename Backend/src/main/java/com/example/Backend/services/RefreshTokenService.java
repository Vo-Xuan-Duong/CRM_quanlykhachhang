package com.example.Backend.services;

import com.example.Backend.models.RefreshToken;
import com.example.Backend.repositorys.RefreshTokenRepository;

public class RefreshTokenService {
    private final RefreshTokenRepository refreshTokenRepository;

    public RefreshTokenService(RefreshTokenRepository refreshTokenRepository) {
        this.refreshTokenRepository = refreshTokenRepository;
    }

    public RefreshToken createRefreshToken(String tokenId, String token) {
        RefreshToken refreshToken = RefreshToken.builder()
                .id(tokenId)
                .token(token)
                .build();
        return refreshTokenRepository.save(refreshToken);
    }

    public RefreshToken getRefreshToken(String tokenId) {
        return refreshTokenRepository.findById(tokenId)
                .orElseThrow(() -> new RuntimeException("Refresh token not found"));
    }

    public void deleteRefreshToken(String tokenId) {
        refreshTokenRepository.deleteById(tokenId);
    }

    public void deleteAllRefreshTokensByUserId(String userId) {
        refreshTokenRepository.findAll().stream()
                .filter(token -> token.getId().equals(userId))
                .forEach(token -> refreshTokenRepository.deleteById(token.getId()));
    }
}
