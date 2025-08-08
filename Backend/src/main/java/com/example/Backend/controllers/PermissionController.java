package com.example.Backend.controllers;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.permission.PermissionRequest;
import com.example.Backend.services.PermissionService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/permissions")
public class PermissionController {

    private final PermissionService permissionService;

    public PermissionController(PermissionService permissionService) {
        this.permissionService = permissionService;
    }

    @GetMapping
    public ResponseEntity<?> getAllPermissions(@PageableDefault(page = 0, size = 10) Pageable pageable) {
        try {
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Permissions retrieved successfully")
                    .data(permissionService.getAllPermissions(pageable))
                    .status(200)
                    .build();
            return ResponseEntity.ok(responseData);
        }catch (Exception e){
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Error retrieving permissions: " + e.getMessage())
                    .status(500)
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }

    @GetMapping("/{permissionId}")
    public ResponseEntity<?> getPermissionById(@PathVariable long permissionId) {
        try {
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Permission retrieved successfully")
                    .data(permissionService.getPermissionById(permissionId))
                    .status(200)
                    .build();
            return ResponseEntity.ok(responseData);
        }catch (Exception e){
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Error retrieving permission: " + e.getMessage())
                    .status(500)
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }

    @PostMapping
    public ResponseEntity<?> createPermission(@RequestBody PermissionRequest permissionRequest) {
        try {
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Permission created successfully")
                    .data(permissionService.createPermission(permissionRequest))
                    .status(201)
                    .build();
            return ResponseEntity.status(201).body(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Error creating permission: " + e.getMessage())
                    .status(500)
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }

    @PutMapping("/{permissionId}")
    public ResponseEntity<?> updatePermission(@PathVariable long permissionId,@RequestBody PermissionRequest permissionRequest) {
        try {
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Permission updated successfully")
                    .data(permissionService.updatePermission(permissionId, permissionRequest))
                    .status(200)
                    .build();
            return ResponseEntity.ok(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Error updating permission: " + e.getMessage())
                    .status(500)
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }

    @DeleteMapping("/{permissionId}")
    public ResponseEntity<?> deletePermission(@PathVariable long permissionId) {
        try {
            permissionService.deletePermission(permissionId);
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Permission deleted successfully")
                    .status(204)
                    .build();
            return ResponseEntity.status(204).body(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Error deleting permission: " + e.getMessage())
                    .status(500)
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }
}
