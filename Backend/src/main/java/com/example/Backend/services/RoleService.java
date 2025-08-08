package com.example.Backend.services;

import com.example.Backend.dtos.role.AddPermisstionRequest;
import com.example.Backend.dtos.role.RoleRequest;
import com.example.Backend.dtos.role.RoleResponse;
import com.example.Backend.mappers.RoleMapper;
import com.example.Backend.models.Role;
import com.example.Backend.repositorys.PermissionRepository;
import com.example.Backend.repositorys.RoleRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class RoleService {

    private final RoleRepository roleRepository;
    private final RoleMapper roleMapper;
    private final PermissionRepository permissionRepository;

    public RoleService(RoleRepository roleRepository, RoleMapper roleMapper,
                       PermissionRepository permissionRepository) {
        this.roleRepository = roleRepository;
        this.roleMapper = roleMapper;
        this.permissionRepository = permissionRepository;
    }

    public RoleResponse createRole(RoleRequest roleRequest) {
        Role role = Role.builder()
                .role(roleRequest.getRole())
                .description(roleRequest.getDescription())
                .build();
        return roleMapper.mapTpResponse(roleRepository.save(role));
    }

    public RoleResponse updateRole(long roleId, RoleRequest roleRequest) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found"));

        role.setRole(roleRequest.getRole());
        role.setDescription(roleRequest.getDescription());

        return roleMapper.mapTpResponse(roleRepository.save(role));
    }

    public void deleteRole(long roleId) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found"));

        roleRepository.delete(role);
    }

    public RoleResponse getRoleById(long roleId) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found"));

        return roleMapper.mapTpResponse(role);
    }

    public List<RoleResponse> getAllRoles() {
        return roleRepository.findAll().stream()
                .map(roleMapper::mapTpResponse)
                .collect(Collectors.toList());
    }

    public void addPermissionToRole(long roleId, AddPermisstionRequest addPermissionRequest) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found"));

        addPermissionRequest.getPermissions().forEach(permission -> {
            permissionRepository.findByPermission(permission)
                    .ifPresentOrElse(
                            perm -> role.getPermissions().add(perm),
                            () -> {
                                throw new RuntimeException("Permission not found: " + permission);
                            }
                    );
        });
        roleRepository.save(role);
    }

    public void removePermissionFromRole(long roleId, String permission) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new RuntimeException("Role not found"));

        permissionRepository.findByPermission(permission)
                .ifPresentOrElse(
                        perm -> {
                            role.getPermissions().remove(perm);
                            roleRepository.save(role);
                        },
                        () -> {
                            throw new RuntimeException("Permission not found: " + permission);
                        }
                );
    }


//    public List<RoleResponse> getRolesByPermission(String permission) {
//        return roleRepository.findByPermissions_Permission(permission).stream()
//                .map(roleMapper::mapTpResponse)
//                .collect(Collectors.toList());
//    }
}
