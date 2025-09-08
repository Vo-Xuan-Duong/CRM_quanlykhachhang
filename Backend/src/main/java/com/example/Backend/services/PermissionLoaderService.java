package com.example.Backend.services;

import java.util.HashSet;
import java.util.Set;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Backend.repositorys.RoleRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class PermissionLoaderService {

    private final RoleRepository roleRepository;

    @Transactional(readOnly = true)
    public Set<String> loadPermissionsForRole(String roleCode) {
        try {
            return roleRepository.findByCode(roleCode)
                    .map(role -> {
                        if (role.getPermissions() != null) {
                            return role.getPermissions().stream()
                                    .map(permission -> permission.getCode())
                                    .collect(java.util.stream.Collectors.toSet());
                        }
                        return new HashSet<String>();
                    })
                    .orElse(new HashSet<>());
        } catch (Exception e) {
            log.warn("Could not load permissions for role {}: {}", roleCode, e.getMessage());
            return new HashSet<>();
        }
    }
}
