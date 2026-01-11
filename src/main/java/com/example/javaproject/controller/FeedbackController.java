package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.Feedback;
import com.example.javaproject.service.FeedbackService;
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
 * REST controller for feedback management operations.
 */
@RestController
@RequestMapping("/api/v1/feedbacks")
@Tag(name = "Feedbacks", description = "Feedback management endpoints")
public class FeedbackController {

    private static final Logger logger = LoggerFactory.getLogger(FeedbackController.class);

    private final FeedbackService feedbackService;

    public FeedbackController(FeedbackService feedbackService) {
        this.feedbackService = feedbackService;
    }

    @GetMapping
    @Operation(summary = "Get all feedbacks", description = "Retrieves a list of all feedbacks")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved feedbacks")
    })
    public ResponseEntity<ApiResponse<List<Feedback>>> getAllFeedbacks() {
        logger.debug("GET /api/v1/feedbacks - Retrieving all feedbacks");
        List<Feedback> feedbacks = feedbackService.getAllFeedbacks();
        return ResponseEntity.ok(ApiResponse.success("Feedbacks retrieved successfully", feedbacks));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get feedback by ID", description = "Retrieves a feedback by its ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Feedback found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Feedback not found")
    })
    public ResponseEntity<ApiResponse<Feedback>> getFeedbackById(
            @Parameter(description = "Feedback ID", required = true) @PathVariable UUID id) {
        logger.debug("GET /api/v1/feedbacks/{} - Retrieving feedback", id);
        Feedback feedback = feedbackService.getFeedbackById(id);
        return ResponseEntity.ok(ApiResponse.success("Feedback retrieved successfully", feedback));
    }

    @PostMapping
    @Operation(summary = "Create feedback", description = "Creates a new feedback")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Feedback created successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Feedback>> createFeedback(@Valid @RequestBody Feedback feedback) {
        logger.debug("POST /api/v1/feedbacks - Creating new feedback");
        Feedback createdFeedback = feedbackService.saveFeedback(feedback);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Feedback created successfully", createdFeedback));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update feedback", description = "Updates an existing feedback")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Feedback updated successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Feedback not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Feedback>> updateFeedback(
            @Parameter(description = "Feedback ID", required = true) @PathVariable UUID id,
            @Valid @RequestBody Feedback feedbackDetails) {
        logger.debug("PUT /api/v1/feedbacks/{} - Updating feedback", id);
        Feedback updatedFeedback = feedbackService.updateFeedback(id, feedbackDetails);
        return ResponseEntity.ok(ApiResponse.success("Feedback updated successfully", updatedFeedback));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete feedback", description = "Deletes a feedback by ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Feedback deleted successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Feedback not found")
    })
    public ResponseEntity<ApiResponse<Void>> deleteFeedback(
            @Parameter(description = "Feedback ID", required = true) @PathVariable UUID id) {
        logger.debug("DELETE /api/v1/feedbacks/{} - Deleting feedback", id);
        feedbackService.deleteFeedback(id);
        return ResponseEntity.ok(ApiResponse.success("Feedback deleted successfully", null));
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "Get feedbacks by student", description = "Retrieves all feedbacks for a specific student")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Feedbacks retrieved successfully")
    })
    public ResponseEntity<ApiResponse<List<Feedback>>> getFeedbacksByStudent(
            @Parameter(description = "Student ID", required = true) @PathVariable UUID studentId) {
        logger.debug("GET /api/v1/feedbacks/student/{} - Retrieving feedbacks", studentId);
        List<Feedback> feedbacks = feedbackService.getFeedbacksByStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success("Feedbacks retrieved successfully", feedbacks));
    }
}
