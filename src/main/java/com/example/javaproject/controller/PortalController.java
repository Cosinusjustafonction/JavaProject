package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.dto.StudentPortalDTO;
import com.example.javaproject.dto.TeacherPortalDTO;
import com.example.javaproject.service.PortalService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

/**
 * REST controller for student and teacher portal operations.
 */
@RestController
@RequestMapping("/api/v1/portal")
@Tag(name = "Portal", description = "Student and Teacher portal endpoints")
public class PortalController {

    private static final Logger logger = LoggerFactory.getLogger(PortalController.class);

    private final PortalService portalService;

    public PortalController(PortalService portalService) {
        this.portalService = portalService;
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "Get student portal data", description = "Retrieves all portal data for a student including courses by level and filière")
    public ResponseEntity<ApiResponse<StudentPortalDTO>> getStudentPortal(
            @Parameter(description = "Student ID") @PathVariable UUID studentId) {
        logger.debug("GET /api/v1/portal/student/{} - Retrieving student portal", studentId);
        StudentPortalDTO data = portalService.getStudentPortalData(studentId);
        return ResponseEntity.ok(ApiResponse.success("Student portal data retrieved successfully", data));
    }

    @GetMapping("/teacher/{teacherId}")
    @Operation(summary = "Get teacher portal data", description = "Retrieves all portal data for a teacher including teaching modules and resources")
    public ResponseEntity<ApiResponse<TeacherPortalDTO>> getTeacherPortal(
            @Parameter(description = "Teacher ID") @PathVariable UUID teacherId) {
        logger.debug("GET /api/v1/portal/teacher/{} - Retrieving teacher portal", teacherId);
        TeacherPortalDTO data = portalService.getTeacherPortalData(teacherId);
        return ResponseEntity.ok(ApiResponse.success("Teacher portal data retrieved successfully", data));
    }
}
