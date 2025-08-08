package com.example.Backend.services;

import com.example.Backend.dtos.permission.PermissionRequest;
import com.example.Backend.dtos.permission.PermissionResponse;
import com.example.Backend.mappers.PermissionMapper;
import com.example.Backend.models.Permission;
import com.example.Backend.repositorys.PermissionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
public class PermissionService {
    private final PermissionRepository permissionRepository;
    private final PermissionMapper permissionMapper;

    public PermissionService(PermissionRepository permissionRepository, PermissionMapper permissionMapper) {
        this.permissionMapper = permissionMapper;
        this.permissionRepository = permissionRepository;
    }

    public PermissionResponse createPermission(PermissionRequest permissionRequest) {
        Permission permission = Permission.builder()
                .permission(permissionRequest.getPermission())
                .description(permissionRequest.getDescription())
                .build();
        return permissionMapper.mapToResponse(permissionRepository.save(permission));
    }

    public PermissionResponse updatePermission(long permissionId, PermissionRequest permissionRequest) {
        Permission permission = permissionRepository.findById(permissionId)
                .orElseThrow(() -> new RuntimeException("Permission not found"));

        permission.setPermission(permissionRequest.getPermission());
        permission.setDescription(permissionRequest.getDescription());

        return permissionMapper.mapToResponse(permissionRepository.save(permission));
    }

    public void deletePermission(long permissionId) {
        Permission permission = permissionRepository.findById(permissionId)
                .orElseThrow(() -> new RuntimeException("Permission not found"));

        permissionRepository.delete(permission);
    }

    public PermissionResponse getPermissionById(long permissionId) {
        Permission permission = permissionRepository.findById(permissionId)
                .orElseThrow(() -> new RuntimeException("Permission not found"));

        return permissionMapper.mapToResponse(permission);
    }

    public Page<PermissionResponse> getAllPermissions(Pageable pageable) {
        return permissionRepository.findAll(pageable)
                .map(permissionMapper::mapToResponse);
    }

}
