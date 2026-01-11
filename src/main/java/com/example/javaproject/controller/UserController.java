package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.exception.ResourceAlreadyExistsException;
import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.User;
import com.example.javaproject.model.UserRole;
import com.example.javaproject.repository.UserRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST controller for user management operations.
 */
@RestController
@RequestMapping("/api/v1/users")
@Tag(name = "Users", description = "User management endpoints")
public class UserController {

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    @Operation(summary = "Get all users", description = "Retrieves all users in the system")
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers() {
        logger.debug("GET /api/v1/users - Retrieving all users");
        List<User> users = userRepository.findAll();
        logger.info("Retrieved {} users", users.size());
        return ResponseEntity.ok(ApiResponse.success("Users retrieved successfully", users));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get user by ID", description = "Retrieves a user by their ID")
    public ResponseEntity<ApiResponse<User>> getUserById(@PathVariable UUID id) {
        logger.debug("GET /api/v1/users/{} - Retrieving user", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        return ResponseEntity.ok(ApiResponse.success("User retrieved successfully", user));
    }

    @GetMapping("/me")
    @Operation(summary = "Get current user", description = "Retrieves the currently authenticated user")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "User found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "User not found")
    })
    public ResponseEntity<ApiResponse<User>> getCurrentUser(Authentication authentication) {
        logger.debug("GET /api/v1/users/me - Retrieving current user: {}", authentication.getName());
        User user = userRepository.findByUsername(authentication.getName())
                .orElseThrow(() -> {
                    logger.warn("Current user not found: {}", authentication.getName());
                    return new ResourceNotFoundException("User", "username", authentication.getName());
                });
        return ResponseEntity.ok(ApiResponse.success("Current user retrieved successfully", user));
    }

    @PostMapping
    @Operation(summary = "Create user", description = "Creates a new user")
    @Transactional
    public ResponseEntity<ApiResponse<User>> createUser(@Valid @RequestBody User user) {
        logger.debug("POST /api/v1/users - Creating new user: {}", user.getUsername());
        
        if (userRepository.findByUsername(user.getUsername()).isPresent()) {
            throw new ResourceAlreadyExistsException("User", "username", user.getUsername());
        }
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new ResourceAlreadyExistsException("User", "email", user.getEmail());
        }
        
        user.setMotDePasse(passwordEncoder.encode(user.getMotDePasse()));
        if (user.getRole() == null) {
            user.setRole(UserRole.ETUDIANT);
        }
        user.setIsActif(true);
        
        User savedUser = userRepository.save(user);
        logger.info("User created successfully with ID: {}", savedUser.getId());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("User created successfully", savedUser));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update user", description = "Updates an existing user")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "User updated successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "User not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    @Transactional
    public ResponseEntity<ApiResponse<User>> updateUser(
            @Parameter(description = "User ID", required = true) @PathVariable UUID id,
            @Valid @RequestBody User userDetails) {
        logger.debug("PUT /api/v1/users/{} - Updating user", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("User not found with ID: {}", id);
                    return new ResourceNotFoundException("User", "id", id);
                });
        
        user.setEmail(userDetails.getEmail());
        if (userDetails.getMotDePasse() != null && !userDetails.getMotDePasse().isEmpty()) {
            user.setMotDePasse(passwordEncoder.encode(userDetails.getMotDePasse()));
        }
        user.setProfil(userDetails.getProfil());
        
        User updatedUser = userRepository.save(user);
        logger.info("User updated successfully with ID: {}", updatedUser.getId());
        return ResponseEntity.ok(ApiResponse.success("User updated successfully", updatedUser));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete user", description = "Deletes a user by ID")
    @Transactional
    public ResponseEntity<ApiResponse<Void>> deleteUser(@PathVariable UUID id) {
        logger.debug("DELETE /api/v1/users/{} - Deleting user", id);
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User", "id", id);
        }
        userRepository.deleteById(id);
        logger.info("User deleted successfully with ID: {}", id);
        return ResponseEntity.ok(ApiResponse.success("User deleted successfully", null));
    }
}
