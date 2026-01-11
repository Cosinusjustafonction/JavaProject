package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.dto.ChangePasswordRequest;
import com.example.javaproject.dto.JwtAuthenticationResponse;
import com.example.javaproject.dto.LoginRequest;
import com.example.javaproject.dto.RegisterRequest;
import com.example.javaproject.dto.UpdateProfileRequest;
import com.example.javaproject.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * REST controller for authentication operations.
 */
@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication", description = "Authentication and registration endpoints")
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    @Operation(summary = "Authenticate user", description = "Authenticates a user and returns a JWT token")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Authentication successful"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "401", description = "Invalid credentials"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<JwtAuthenticationResponse>> authenticateUser(
            @Valid @RequestBody LoginRequest loginRequest) {
        logger.debug("Login request received for: {}", loginRequest.getUsernameOrEmail());
        JwtAuthenticationResponse response = authService.authenticateUser(loginRequest);
        return ResponseEntity.ok(ApiResponse.success("Login successful", response));
    }

    @PostMapping("/register")
    @Operation(summary = "Register new user", description = "Registers a new user in the system")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Registration successful"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "User already exists"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<String>> registerUser(
            @Valid @RequestBody RegisterRequest registerRequest) {
        logger.debug("Registration request received for: {}", registerRequest.getUsername());
        authService.registerUser(registerRequest);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("User registered successfully", null));
    }

    @PostMapping("/change-password/{userId}")
    @Operation(summary = "Change password", description = "Changes the user's password")
    public ResponseEntity<ApiResponse<String>> changePassword(
            @Parameter(description = "User ID") @PathVariable UUID userId,
            @Valid @RequestBody ChangePasswordRequest request) {
        logger.debug("Password change request for user: {}", userId);
        authService.changePassword(userId, request);
        return ResponseEntity.ok(ApiResponse.success("Password changed successfully", null));
    }

    @PutMapping("/profile/student/{studentId}")
    @Operation(summary = "Update student profile", description = "Updates a student's profile information")
    public ResponseEntity<ApiResponse<String>> updateStudentProfile(
            @Parameter(description = "Student ID") @PathVariable UUID studentId,
            @Valid @RequestBody UpdateProfileRequest request) {
        logger.debug("Profile update request for student: {}", studentId);
        authService.updateStudentProfile(studentId, request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", null));
    }

    @PutMapping("/profile/teacher/{teacherId}")
    @Operation(summary = "Update teacher profile", description = "Updates a teacher's profile information")
    public ResponseEntity<ApiResponse<String>> updateTeacherProfile(
            @Parameter(description = "Teacher ID") @PathVariable UUID teacherId,
            @Valid @RequestBody UpdateProfileRequest request) {
        logger.debug("Profile update request for teacher: {}", teacherId);
        authService.updateTeacherProfile(teacherId, request);
        return ResponseEntity.ok(ApiResponse.success("Profile updated successfully", null));
    }
}
