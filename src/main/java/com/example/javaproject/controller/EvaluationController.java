package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.Evaluation;
import com.example.javaproject.service.EvaluationService;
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
 * REST controller for evaluation management operations.
 */
@RestController
@RequestMapping("/api/v1/evaluations")
@Tag(name = "Evaluations", description = "Evaluation management endpoints")
public class EvaluationController {

    private static final Logger logger = LoggerFactory.getLogger(EvaluationController.class);

    private final EvaluationService evaluationService;

    public EvaluationController(EvaluationService evaluationService) {
        this.evaluationService = evaluationService;
    }

    @GetMapping
    @Operation(summary = "Get all evaluations", description = "Retrieves a list of all evaluations")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved evaluations")
    })
    public ResponseEntity<ApiResponse<List<Evaluation>>> getAllEvaluations() {
        logger.debug("GET /api/v1/evaluations - Retrieving all evaluations");
        List<Evaluation> evaluations = evaluationService.getAllEvaluations();
        return ResponseEntity.ok(ApiResponse.success("Evaluations retrieved successfully", evaluations));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get evaluation by ID", description = "Retrieves an evaluation by its ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Evaluation found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Evaluation not found")
    })
    public ResponseEntity<ApiResponse<Evaluation>> getEvaluationById(
            @Parameter(description = "Evaluation ID", required = true) @PathVariable UUID id) {
        logger.debug("GET /api/v1/evaluations/{} - Retrieving evaluation", id);
        Evaluation evaluation = evaluationService.getEvaluationById(id);
        return ResponseEntity.ok(ApiResponse.success("Evaluation retrieved successfully", evaluation));
    }

    @PostMapping
    @Operation(summary = "Create evaluation", description = "Creates a new evaluation with automatic final grade calculation")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Evaluation created successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Evaluation>> createEvaluation(@Valid @RequestBody Evaluation evaluation) {
        logger.debug("POST /api/v1/evaluations - Creating new evaluation");
        Evaluation createdEvaluation = evaluationService.saveEvaluation(evaluation);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Evaluation created successfully", createdEvaluation));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update evaluation", description = "Updates an existing evaluation")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Evaluation updated successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Evaluation not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Evaluation>> updateEvaluation(
            @Parameter(description = "Evaluation ID", required = true) @PathVariable UUID id,
            @Valid @RequestBody Evaluation evaluationDetails) {
        logger.debug("PUT /api/v1/evaluations/{} - Updating evaluation", id);
        Evaluation updatedEvaluation = evaluationService.updateEvaluation(id, evaluationDetails);
        return ResponseEntity.ok(ApiResponse.success("Evaluation updated successfully", updatedEvaluation));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete evaluation", description = "Deletes an evaluation by ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Evaluation deleted successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Evaluation not found")
    })
    public ResponseEntity<ApiResponse<Void>> deleteEvaluation(
            @Parameter(description = "Evaluation ID", required = true) @PathVariable UUID id) {
        logger.debug("DELETE /api/v1/evaluations/{} - Deleting evaluation", id);
        evaluationService.deleteEvaluation(id);
        return ResponseEntity.ok(ApiResponse.success("Evaluation deleted successfully", null));
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "Get evaluations by student", description = "Retrieves all evaluations for a specific student")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Evaluations retrieved successfully")
    })
    public ResponseEntity<ApiResponse<List<Evaluation>>> getEvaluationsByStudent(
            @Parameter(description = "Student ID", required = true) @PathVariable UUID studentId) {
        logger.debug("GET /api/v1/evaluations/student/{} - Retrieving evaluations", studentId);
        List<Evaluation> evaluations = evaluationService.getEvaluationsByStudentId(studentId);
        return ResponseEntity.ok(ApiResponse.success("Evaluations retrieved successfully", evaluations));
    }
}
