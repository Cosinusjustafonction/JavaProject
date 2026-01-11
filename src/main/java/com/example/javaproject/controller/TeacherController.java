package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.Teacher;
import com.example.javaproject.service.TeacherService;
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
 * REST controller for teacher management operations.
 */
@RestController
@RequestMapping("/api/v1/teachers")
@Tag(name = "Teachers", description = "Teacher management endpoints")
public class TeacherController {

    private static final Logger logger = LoggerFactory.getLogger(TeacherController.class);

    private final TeacherService teacherService;

    public TeacherController(TeacherService teacherService) {
        this.teacherService = teacherService;
    }

    @GetMapping
    @Operation(summary = "Get all teachers", description = "Retrieves a list of all teachers")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved teachers")
    })
    public ResponseEntity<ApiResponse<List<Teacher>>> getAllTeachers() {
        logger.debug("GET /api/v1/teachers - Retrieving all teachers");
        List<Teacher> teachers = teacherService.getAllTeachers();
        return ResponseEntity.ok(ApiResponse.success("Teachers retrieved successfully", teachers));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get teacher by ID", description = "Retrieves a teacher by their ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Teacher found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Teacher not found")
    })
    public ResponseEntity<ApiResponse<Teacher>> getTeacherById(
            @Parameter(description = "Teacher ID", required = true) @PathVariable UUID id) {
        logger.debug("GET /api/v1/teachers/{} - Retrieving teacher", id);
        Teacher teacher = teacherService.getTeacherById(id);
        return ResponseEntity.ok(ApiResponse.success("Teacher retrieved successfully", teacher));
    }

    @PostMapping
    @Operation(summary = "Create teacher", description = "Creates a new teacher")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Teacher created successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Teacher>> createTeacher(@Valid @RequestBody Teacher teacher) {
        logger.debug("POST /api/v1/teachers - Creating new teacher");
        Teacher createdTeacher = teacherService.createTeacher(teacher);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Teacher created successfully", createdTeacher));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update teacher", description = "Updates an existing teacher")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Teacher updated successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Teacher not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Teacher>> updateTeacher(
            @Parameter(description = "Teacher ID", required = true) @PathVariable UUID id,
            @Valid @RequestBody Teacher teacherDetails) {
        logger.debug("PUT /api/v1/teachers/{} - Updating teacher", id);
        Teacher updatedTeacher = teacherService.updateTeacher(id, teacherDetails);
        return ResponseEntity.ok(ApiResponse.success("Teacher updated successfully", updatedTeacher));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete teacher", description = "Deletes a teacher by ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Teacher deleted successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Teacher not found")
    })
    public ResponseEntity<ApiResponse<Void>> deleteTeacher(
            @Parameter(description = "Teacher ID", required = true) @PathVariable UUID id) {
        logger.debug("DELETE /api/v1/teachers/{} - Deleting teacher", id);
        teacherService.deleteTeacher(id);
        return ResponseEntity.ok(ApiResponse.success("Teacher deleted successfully", null));
    }
}
