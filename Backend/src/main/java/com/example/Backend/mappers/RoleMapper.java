package com.example.Backend.mappers;

import com.example.Backend.dtos.role.RoleResponse;
import com.example.Backend.models.Role;
import org.springframework.stereotype.Service;

@Service
public class RoleMapper {
    public RoleResponse mapTpResponse(Role role) {
        return RoleResponse.builder()
                .role(role.getRole())
                .description(role.getDescription())
                .build();
    }
}
