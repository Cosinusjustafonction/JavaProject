package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.Filiere;
import com.example.javaproject.service.FiliereService;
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

import java.util.List;
import java.util.UUID;

/**
 * REST controller for filière management operations.
 */
@RestController
@RequestMapping("/api/v1/filieres")
@Tag(name = "Filieres", description = "Filière (academic program) management endpoints")
public class FiliereController {

    private static final Logger logger = LoggerFactory.getLogger(FiliereController.class);

    private final FiliereService filiereService;

    public FiliereController(FiliereService filiereService) {
        this.filiereService = filiereService;
    }

    @GetMapping
    @Operation(summary = "Get all filières", description = "Retrieves a list of all filières")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved filières")
    })
    public ResponseEntity<ApiResponse<List<Filiere>>> getAllFilieres() {
        logger.debug("GET /api/v1/filieres - Retrieving all filières");
        List<Filiere> filieres = filiereService.getAllFilieres();
        return ResponseEntity.ok(ApiResponse.success("Filières retrieved successfully", filieres));
    }

    @GetMapping("/active")
    @Operation(summary = "Get active filières", description = "Retrieves only active filières")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved active filières")
    })
    public ResponseEntity<ApiResponse<List<Filiere>>> getActiveFilieres() {
        logger.debug("GET /api/v1/filieres/active - Retrieving active filières");
        List<Filiere> filieres = filiereService.getActiveFilieres();
        return ResponseEntity.ok(ApiResponse.success("Active filières retrieved successfully", filieres));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get filière by ID", description = "Retrieves a filière by its ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Filière found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Filière not found")
    })
    public ResponseEntity<ApiResponse<Filiere>> getFiliereById(
            @Parameter(description = "Filière ID", required = true) @PathVariable UUID id) {
        logger.debug("GET /api/v1/filieres/{} - Retrieving filière", id);
        Filiere filiere = filiereService.getFiliereById(id);
        return ResponseEntity.ok(ApiResponse.success("Filière retrieved successfully", filiere));
    }

    @PostMapping
    @Operation(summary = "Create filière", description = "Creates a new filière")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Filière created successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Filière with same name already exists"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Filiere>> createFiliere(@Valid @RequestBody Filiere filiere) {
        logger.debug("POST /api/v1/filieres - Creating new filière");
        Filiere createdFiliere = filiereService.createFiliere(filiere);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Filière created successfully", createdFiliere));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update filière", description = "Updates an existing filière")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Filière updated successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Filière not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "Filière with same name already exists"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Filiere>> updateFiliere(
            @Parameter(description = "Filière ID", required = true) @PathVariable UUID id,
            @Valid @RequestBody Filiere filiereDetails) {
        logger.debug("PUT /api/v1/filieres/{} - Updating filière", id);
        Filiere updatedFiliere = filiereService.updateFiliere(id, filiereDetails);
        return ResponseEntity.ok(ApiResponse.success("Filière updated successfully", updatedFiliere));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete filière", description = "Deletes a filière by ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Filière deleted successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Filière not found")
    })
    public ResponseEntity<ApiResponse<Void>> deleteFiliere(
            @Parameter(description = "Filière ID", required = true) @PathVariable UUID id) {
        logger.debug("DELETE /api/v1/filieres/{} - Deleting filière", id);
        filiereService.deleteFiliere(id);
        return ResponseEntity.ok(ApiResponse.success("Filière deleted successfully", null));
    }
}
