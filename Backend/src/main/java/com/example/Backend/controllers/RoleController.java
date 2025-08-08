package com.example.Backend.controllers;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.role.AddPermisstionRequest;
import com.example.Backend.dtos.role.RoleRequest;
import com.example.Backend.services.RoleService;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/roles")
public class RoleController {

    private final RoleService roleService;

    public RoleController(RoleService roleService) {
        this.roleService = roleService;
    }

    @PostMapping
    public ResponseEntity<?> createRole(@RequestBody RoleRequest roleRequest) {
        try {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(201)
                    .message("Role created successfully")
                    .data(roleService.createRole(roleRequest))
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        }catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Error creating role: " + e.getMessage())
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        }
    }

    @GetMapping
    public ResponseEntity<?> getAllRoles(@PageableDefault(size = 10, page = 0) Pageable pageable) {
        try {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Roles retrieved successfully")
                    .data(roleService.getAllRoles())
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Error retrieving roles: " + e.getMessage())
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        }
    }

    @GetMapping("/{roleId}")
    public ResponseEntity<?> getRoleById(@PathVariable long roleId) {
        try {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Role retrieved successfully")
                    .data(roleService.getRoleById(roleId))
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Error retrieving role: " + e.getMessage())
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        }
    }

    @DeleteMapping("/{roleId}")
    public ResponseEntity<?> deleteRole(@PathVariable long roleId) {
        try {
            roleService.deleteRole(roleId);
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Role deleted successfully")
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Error deleting role: " + e.getMessage())
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        }
    }

    @PutMapping("/{roleId}")
    public ResponseEntity<?> updateRole(@PathVariable long roleId, @RequestBody RoleRequest roleRequest){
        try {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Role updated successfully")
                    .data(roleService.updateRole(roleId, roleRequest))
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Error updating role: " + e.getMessage())
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        }
    }

    @PostMapping("/{roleId}/add-permission")
    public ResponseEntity<?> addPermissionToRole(@PathVariable long roleId, @RequestBody AddPermisstionRequest addPermissionRequest) {
        try {
            roleService.addPermissionToRole(roleId, addPermissionRequest);
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Permission added to role successfully")
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Error adding permission to role: " + e.getMessage())
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        }
    }

    @DeleteMapping("/{roleId}/remove-permission")
    public ResponseEntity<?> removePermissionFromRole(@PathVariable long roleId, @RequestParam String permission) {
        try {
            roleService.removePermissionFromRole(roleId, permission);
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Permission removed from role successfully")
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Error removing permission from role: " + e.getMessage())
                    .build();
            return ResponseEntity.status(responseData.getStatus()).body(responseData);
        }
    }

}
