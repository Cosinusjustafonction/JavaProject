package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.AssignmentSubmission;
import com.example.javaproject.service.AssignmentSubmissionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.net.URLConnection;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * REST controller for assignment submission management operations.
 */
@RestController
@RequestMapping("/api/v1/assignments/submissions")
@Tag(name = "Assignment Submissions", description = "Assignment submission management endpoints")
public class AssignmentSubmissionController {

    private static final Logger logger = LoggerFactory.getLogger(AssignmentSubmissionController.class);

    private final AssignmentSubmissionService submissionService;

    public AssignmentSubmissionController(AssignmentSubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    @PostMapping("/assignment/{assignmentId}/student/{studentId}")
    @Operation(summary = "Submit assignment", description = "Submits an assignment with file upload")
    public ResponseEntity<ApiResponse<AssignmentSubmission>> submitAssignment(
            @Parameter(description = "Assignment ID") @PathVariable UUID assignmentId,
            @Parameter(description = "Student ID") @PathVariable UUID studentId,
            @RequestParam("file") MultipartFile file) {
        logger.debug("POST /api/v1/assignments/submissions - Submitting assignment {} for student {}", assignmentId, studentId);
        try {
            AssignmentSubmission submission = submissionService.submitAssignment(file, assignmentId, studentId);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Assignment submitted successfully", submission));
        } catch (Exception ex) {
            logger.error("Error submitting assignment", ex);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to submit assignment: " + ex.getMessage()));
        }
    }

    @PutMapping("/{submissionId}")
    @Operation(summary = "Update submission", description = "Updates an existing submission (resubmission)")
    public ResponseEntity<ApiResponse<AssignmentSubmission>> updateSubmission(
            @Parameter(description = "Submission ID") @PathVariable UUID submissionId,
            @RequestParam(value = "file", required = false) MultipartFile file) {
        logger.debug("PUT /api/v1/assignments/submissions/{} - Updating submission", submissionId);
        try {
            AssignmentSubmission submission = submissionService.updateSubmission(file, submissionId);
            return ResponseEntity.ok(ApiResponse.success("Submission updated successfully", submission));
        } catch (Exception ex) {
            logger.error("Error updating submission", ex);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to update submission: " + ex.getMessage()));
        }
    }

    @PostMapping("/{submissionId}/grade")
    @Operation(summary = "Grade submission", description = "Grades a student's submission")
    public ResponseEntity<ApiResponse<AssignmentSubmission>> gradeSubmission(
            @Parameter(description = "Submission ID") @PathVariable UUID submissionId,
            @RequestParam("grade") BigDecimal grade,
            @RequestParam(value = "feedback", required = false) String feedback,
            @RequestParam("teacherId") UUID teacherId) {
        logger.debug("POST /api/v1/assignments/submissions/{}/grade - Grading submission", submissionId);
        try {
            AssignmentSubmission gradedSubmission = submissionService.gradeSubmission(submissionId, grade, feedback, teacherId);
            return ResponseEntity.ok(ApiResponse.success("Submission graded successfully", gradedSubmission));
        } catch (Exception ex) {
            logger.error("Error grading submission", ex);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to grade submission: " + ex.getMessage()));
        }
    }

    @GetMapping("/assignment/{assignmentId}")
    @Operation(summary = "Get submissions by assignment", description = "Retrieves all submissions for an assignment")
    public ResponseEntity<ApiResponse<List<AssignmentSubmission>>> getSubmissionsByAssignment(
            @Parameter(description = "Assignment ID") @PathVariable UUID assignmentId) {
        logger.debug("GET /api/v1/assignments/submissions/assignment/{} - Retrieving submissions", assignmentId);
        List<AssignmentSubmission> submissions = submissionService.getSubmissionsByAssignment(assignmentId);
        return ResponseEntity.ok(ApiResponse.success("Submissions retrieved successfully", submissions));
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "Get submissions by student", description = "Retrieves all submissions by a student")
    public ResponseEntity<ApiResponse<List<AssignmentSubmission>>> getSubmissionsByStudent(
            @Parameter(description = "Student ID") @PathVariable UUID studentId) {
        logger.debug("GET /api/v1/assignments/submissions/student/{} - Retrieving submissions", studentId);
        List<AssignmentSubmission> submissions = submissionService.getSubmissionsByStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success("Submissions retrieved successfully", submissions));
    }

    @GetMapping("/assignment/{assignmentId}/student/{studentId}")
    @Operation(summary = "Get student's submission for assignment", description = "Retrieves a student's submission for a specific assignment")
    public ResponseEntity<ApiResponse<AssignmentSubmission>> getSubmissionByAssignmentAndStudent(
            @Parameter(description = "Assignment ID") @PathVariable UUID assignmentId,
            @Parameter(description = "Student ID") @PathVariable UUID studentId) {
        logger.debug("GET /api/v1/assignments/submissions/assignment/{}/student/{} - Retrieving submission", assignmentId, studentId);
        Optional<AssignmentSubmission> submission = submissionService.getSubmissionByAssignmentAndStudent(assignmentId, studentId);
        if (submission.isPresent()) {
            return ResponseEntity.ok(ApiResponse.success("Submission retrieved successfully", submission.get()));
        } else {
            return ResponseEntity.ok(ApiResponse.success("No submission found", null));
        }
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get submission by ID", description = "Retrieves a submission by its ID")
    public ResponseEntity<ApiResponse<AssignmentSubmission>> getSubmissionById(
            @Parameter(description = "Submission ID") @PathVariable UUID id) {
        logger.debug("GET /api/v1/assignments/submissions/{} - Retrieving submission", id);
        AssignmentSubmission submission = submissionService.getSubmissionById(id);
        return ResponseEntity.ok(ApiResponse.success("Submission retrieved successfully", submission));
    }

    @GetMapping("/files/{fileName:.+}")
    @Operation(summary = "Download submitted file", description = "Downloads a submitted assignment file")
    public ResponseEntity<Resource> downloadFile(
            @Parameter(description = "File name") @PathVariable String fileName) {
        logger.debug("GET /api/v1/assignments/submissions/files/{} - Downloading file", fileName);
        try {
            Resource resource = submissionService.loadFileAsResource(fileName);
            
            String contentType = "application/octet-stream";
            String originalFilename = fileName;
            
            // Try to get original filename from database
            try {
                // Find submission by file URL
                List<AssignmentSubmission> allSubmissions = submissionService.getSubmissionsByStudent(UUID.randomUUID()); // This won't work, need better approach
                // For now, just use the filename
            } catch (Exception e) {
                logger.debug("Could not find submission for filename: {}, using defaults", fileName);
            }
            
            // Try to guess content type from filename
            String guessedType = URLConnection.guessContentTypeFromName(originalFilename);
            if (guessedType != null) {
                contentType = guessedType;
            }
            
            // Encode filename for proper handling of special characters
            String encodedFilename = URLEncoder.encode(originalFilename, StandardCharsets.UTF_8)
                    .replace("+", "%20");
            
            logger.debug("Downloading file: {} as {} with content-type: {}", fileName, originalFilename, contentType);
            
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, 
                            String.format("attachment; filename=\"%s\"; filename*=UTF-8''%s", 
                                    originalFilename, encodedFilename))
                    .body(resource);
        } catch (Exception ex) {
            logger.error("Error downloading file: {}", fileName, ex);
            return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
        }
    }
}
