package com.example.Backend.controllers;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.auth.ChangePasswordRequest;
import com.example.Backend.dtos.auth.LoginRequest;
import com.example.Backend.dtos.auth.RegisterRequest;
import com.example.Backend.services.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try{
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Successfully logged in")
                    .data(authService.loginHandler(loginRequest))
                    .build();
            return ResponseEntity.ok(responseData);
        }catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Login failed: " + e.getMessage())
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest registerRequest) {
        try {
            boolean isRegistered = authService.registerHandler(registerRequest);
            ResponseData<?> responseData = ResponseData.builder()
                    .status(201)
                    .message("Successfully registered")
                    .data(isRegistered)
                    .build();
            return ResponseEntity.status(201).body(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Registration failed: " + e.getMessage())
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout() {
        try {
            boolean isLoggedOut = authService.logoutHandler();
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Successfully logged out")
                    .data(isLoggedOut)
                    .build();
            return ResponseEntity.ok(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Logout failed: " + e.getMessage())
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody ChangePasswordRequest changePasswordRequest) {
        try {
            boolean isChanged = authService.changePasswordHandler(changePasswordRequest.getOldPassword(), changePasswordRequest.getNewPassword());
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Password changed successfully")
                    .data(isChanged)
                    .build();
            return ResponseEntity.ok(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Password change failed: " + e.getMessage())
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody String email) {
        try {
            boolean isSent = authService.forgotPasswordHandler(email);
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Password reset link sent to email")
                    .data(isSent)
                    .build();
            return ResponseEntity.ok(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Forgot password failed: " + e.getMessage())
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody String token, @RequestBody String newPassword) {
        try {
            boolean isReset = authService.resetPasswordHandler(token, newPassword);
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Password reset successfully")
                    .data(isReset)
                    .build();
            return ResponseEntity.ok(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Reset password failed: " + e.getMessage())
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }

    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody String token) {
        try {
            boolean isVerified = authService.verifyEmailHandler(token);
            ResponseData<?> responseData = ResponseData.builder()
                    .status(200)
                    .message("Email verified successfully")
                    .data(isVerified)
                    .build();
            return ResponseEntity.ok(responseData);
        } catch (Exception e) {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Email verification failed: " + e.getMessage())
                    .build();
            return ResponseEntity.status(500).body(responseData);
        }
    }

}
