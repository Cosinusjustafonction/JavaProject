package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.Affectation;
import com.example.javaproject.service.AffectationService;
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
 * REST controller for affectation (assignment) management operations.
 */
@RestController
@RequestMapping("/api/v1/affectations")
@Tag(name = "Affectations", description = "Teacher-Module assignment (affectation) management endpoints")
public class AffectationController {

    private static final Logger logger = LoggerFactory.getLogger(AffectationController.class);

    private final AffectationService affectationService;

    public AffectationController(AffectationService affectationService) {
        this.affectationService = affectationService;
    }

    @GetMapping
    @Operation(summary = "Get all assignments", description = "Retrieves a list of all assignments")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved assignments")
    })
    public ResponseEntity<ApiResponse<List<Affectation>>> getAllAssignments() {
        logger.debug("GET /api/v1/affectations - Retrieving all affectations");
        List<Affectation> affectations = affectationService.getAllAffectations();
        return ResponseEntity.ok(ApiResponse.success("Affectations retrieved successfully", affectations));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get affectation by ID", description = "Retrieves an affectation by its ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Affectation found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Affectation not found")
    })
    public ResponseEntity<ApiResponse<Affectation>> getAssignmentById(
            @Parameter(description = "Affectation ID", required = true) @PathVariable UUID id) {
        logger.debug("GET /api/v1/affectations/{} - Retrieving affectation", id);
        Affectation affectation = affectationService.getAffectationById(id);
        return ResponseEntity.ok(ApiResponse.success("Affectation retrieved successfully", affectation));
    }

    @PostMapping
    @Operation(summary = "Create affectation", description = "Creates a new affectation (teacher to module)")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Affectation created successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Affectation>> createAssignment(@Valid @RequestBody Affectation affectation) {
        logger.debug("POST /api/v1/affectations - Creating new affectation");
        Affectation createdAffectation = affectationService.createAffectation(affectation);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Affectation created successfully", createdAffectation));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update affectation", description = "Updates an existing affectation")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Affectation updated successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Affectation not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Affectation>> updateAssignment(
            @Parameter(description = "Affectation ID", required = true) @PathVariable UUID id,
            @Valid @RequestBody Affectation affectationDetails) {
        logger.debug("PUT /api/v1/affectations/{} - Updating affectation", id);
        Affectation updatedAffectation = affectationService.updateAffectation(id, affectationDetails);
        return ResponseEntity.ok(ApiResponse.success("Affectation updated successfully", updatedAffectation));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete affectation", description = "Deletes an affectation by ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Affectation deleted successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Affectation not found")
    })
    public ResponseEntity<ApiResponse<Void>> deleteAssignment(
            @Parameter(description = "Affectation ID", required = true) @PathVariable UUID id) {
        logger.debug("DELETE /api/v1/affectations/{} - Deleting affectation", id);
        affectationService.deleteAffectation(id);
        return ResponseEntity.ok(ApiResponse.success("Affectation deleted successfully", null));
    }

    @GetMapping("/module/{moduleId}")
    @Operation(summary = "Get affectations by module", description = "Retrieves all affectations for a specific module")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Affectations retrieved successfully")
    })
    public ResponseEntity<ApiResponse<List<Affectation>>> getAssignmentsByModule(
            @Parameter(description = "Module ID", required = true) @PathVariable UUID moduleId) {
        logger.debug("GET /api/v1/affectations/module/{} - Retrieving affectations", moduleId);
        List<Affectation> affectations = affectationService.getAffectationsByModule(moduleId);
        return ResponseEntity.ok(ApiResponse.success("Affectations retrieved successfully", affectations));
    }

    @GetMapping("/teacher/{teacherId}")
    @Operation(summary = "Get affectations by teacher", description = "Retrieves all affectations for a specific teacher")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Affectations retrieved successfully")
    })
    public ResponseEntity<ApiResponse<List<Affectation>>> getAssignmentsByTeacher(
            @Parameter(description = "Teacher ID", required = true) @PathVariable UUID teacherId) {
        logger.debug("GET /api/v1/affectations/teacher/{} - Retrieving affectations", teacherId);
        List<Affectation> affectations = affectationService.getAffectationsByTeacher(teacherId);
        return ResponseEntity.ok(ApiResponse.success("Affectations retrieved successfully", affectations));
    }
}
