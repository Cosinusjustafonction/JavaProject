package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.Assignment;
import com.example.javaproject.service.AssignmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.net.URLConnection;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * REST controller for assignment management operations.
 */
@RestController
@RequestMapping("/api/v1/assignments")
@Tag(name = "Assignments", description = "Assignment management endpoints")
public class AssignmentController {

    private static final Logger logger = LoggerFactory.getLogger(AssignmentController.class);

    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @GetMapping
    @Operation(summary = "Get all assignments", description = "Retrieves all assignments")
    public ResponseEntity<ApiResponse<List<Assignment>>> getAllAssignments() {
        logger.debug("GET /api/v1/assignments - Retrieving all assignments");
        List<Assignment> assignments = assignmentService.getAllAssignments();
        return ResponseEntity.ok(ApiResponse.success("Assignments retrieved successfully", assignments));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get assignment by ID", description = "Retrieves an assignment by its ID")
    public ResponseEntity<ApiResponse<Assignment>> getAssignmentById(
            @Parameter(description = "Assignment ID") @PathVariable UUID id) {
        logger.debug("GET /api/v1/assignments/{} - Retrieving assignment", id);
        Assignment assignment = assignmentService.getAssignmentById(id);
        return ResponseEntity.ok(ApiResponse.success("Assignment retrieved successfully", assignment));
    }

    @GetMapping("/module/{moduleId}")
    @Operation(summary = "Get assignments by module", description = "Retrieves all active assignments for a module")
    public ResponseEntity<ApiResponse<List<Assignment>>> getAssignmentsByModule(
            @Parameter(description = "Module ID") @PathVariable UUID moduleId) {
        logger.debug("GET /api/v1/assignments/module/{} - Retrieving assignments", moduleId);
        List<Assignment> assignments = assignmentService.getAssignmentsByModule(moduleId);
        return ResponseEntity.ok(ApiResponse.success("Assignments retrieved successfully", assignments));
    }

    @GetMapping("/teacher/{teacherId}")
    @Operation(summary = "Get assignments by teacher", description = "Retrieves all active assignments created by a teacher")
    public ResponseEntity<ApiResponse<List<Assignment>>> getAssignmentsByTeacher(
            @Parameter(description = "Teacher ID") @PathVariable UUID teacherId) {
        logger.debug("GET /api/v1/assignments/teacher/{} - Retrieving assignments", teacherId);
        List<Assignment> assignments = assignmentService.getAssignmentsByTeacher(teacherId);
        return ResponseEntity.ok(ApiResponse.success("Assignments retrieved successfully", assignments));
    }

    @PostMapping("/module/{moduleId}/teacher/{teacherId}")
    @Operation(summary = "Create assignment", description = "Creates a new assignment")
    public ResponseEntity<ApiResponse<Assignment>> createAssignment(
            @Parameter(description = "Module ID") @PathVariable UUID moduleId,
            @Parameter(description = "Teacher ID") @PathVariable UUID teacherId,
            @Valid @RequestBody Assignment assignment) {
        logger.debug("POST /api/v1/assignments - Creating assignment for module: {}", moduleId);
        Assignment createdAssignment = assignmentService.createAssignment(assignment, moduleId, teacherId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Assignment created successfully", createdAssignment));
    }

    @PostMapping(value = "/module/{moduleId}/teacher/{teacherId}/with-file", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Create assignment with file", description = "Creates a new assignment with an attached file")
    public ResponseEntity<ApiResponse<Assignment>> createAssignmentWithFile(
            @Parameter(description = "Module ID") @PathVariable UUID moduleId,
            @Parameter(description = "Teacher ID") @PathVariable UUID teacherId,
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam("dueDate") String dueDate,
            @RequestParam(value = "maxPoints", defaultValue = "100") Integer maxPoints,
            @RequestParam(value = "allowsFileUpload", defaultValue = "true") Boolean allowsFileUpload,
            @RequestParam(value = "maxFileSizeMB", defaultValue = "10") Integer maxFileSizeMB,
            @RequestParam(value = "allowedFileTypes", required = false) String allowedFileTypes,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        logger.debug("POST /api/v1/assignments/with-file - Creating assignment with file for module: {}", moduleId);
        try {
            Assignment assignment = new Assignment();
            assignment.setTitle(title);
            assignment.setDescription(description);
            assignment.setDueDate(LocalDateTime.parse(dueDate));
            assignment.setMaxPoints(maxPoints);
            assignment.setAllowsFileUpload(allowsFileUpload);
            assignment.setMaxFileSizeMB(maxFileSizeMB);
            assignment.setAllowedFileTypes(allowedFileTypes);
            
            Assignment createdAssignment = assignmentService.createAssignmentWithFile(assignment, moduleId, teacherId, file);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Assignment created successfully", createdAssignment));
        } catch (Exception ex) {
            logger.error("Error creating assignment with file", ex);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to create assignment: " + ex.getMessage()));
        }
    }

    @GetMapping("/files/{fileName:.+}")
    @Operation(summary = "Download assignment attachment", description = "Downloads an assignment attachment file")
    public ResponseEntity<Resource> downloadAssignmentFile(
            @Parameter(description = "File name") @PathVariable String fileName) {
        logger.debug("GET /api/v1/assignments/files/{} - Downloading file", fileName);
        try {
            Resource resource = assignmentService.loadFileAsResource(fileName);
            
            String contentType = "application/octet-stream";
            String guessedType = URLConnection.guessContentTypeFromName(fileName);
            if (guessedType != null) {
                contentType = guessedType;
            }
            
            String encodedFilename = URLEncoder.encode(fileName, StandardCharsets.UTF_8)
                    .replace("+", "%20");
            
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, 
                            String.format("attachment; filename=\"%s\"; filename*=UTF-8''%s", 
                                    fileName, encodedFilename))
                    .body(resource);
        } catch (Exception ex) {
            logger.error("Error downloading file: {}", fileName, ex);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update assignment", description = "Updates an existing assignment")
    public ResponseEntity<ApiResponse<Assignment>> updateAssignment(
            @Parameter(description = "Assignment ID") @PathVariable UUID id,
            @Valid @RequestBody Assignment assignmentDetails) {
        logger.debug("PUT /api/v1/assignments/{} - Updating assignment", id);
        Assignment updatedAssignment = assignmentService.updateAssignment(id, assignmentDetails);
        return ResponseEntity.ok(ApiResponse.success("Assignment updated successfully", updatedAssignment));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete assignment", description = "Deletes an assignment by ID")
    public ResponseEntity<ApiResponse<Void>> deleteAssignment(
            @Parameter(description = "Assignment ID") @PathVariable UUID id) {
        logger.debug("DELETE /api/v1/assignments/{} - Deleting assignment", id);
        assignmentService.deleteAssignment(id);
        return ResponseEntity.ok(ApiResponse.success("Assignment deleted successfully", null));
    }
}
