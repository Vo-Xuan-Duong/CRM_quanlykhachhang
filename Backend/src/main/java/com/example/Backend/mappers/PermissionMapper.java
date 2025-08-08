package com.example.Backend.mappers;

import com.example.Backend.dtos.permission.PermissionResponse;
import com.example.Backend.models.Permission;
import org.springframework.stereotype.Service;

@Service
public class PermissionMapper {
    public PermissionResponse mapToResponse(Permission permission) {
        return PermissionResponse.builder()
                .permission(permission.getPermission())
                .description(permission.getDescription())
                .build();
    }
}
