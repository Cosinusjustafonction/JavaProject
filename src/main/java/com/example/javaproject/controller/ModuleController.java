package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.Module;
import com.example.javaproject.model.Student;
import com.example.javaproject.model.Teacher;
import com.example.javaproject.service.ModuleService;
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
 * REST controller for module management operations.
 */
@RestController
@RequestMapping("/api/v1/modules")
@Tag(name = "Modules", description = "Module management endpoints")
public class ModuleController {

    private static final Logger logger = LoggerFactory.getLogger(ModuleController.class);

    private final ModuleService moduleService;

    public ModuleController(ModuleService moduleService) {
        this.moduleService = moduleService;
    }

    @GetMapping
    @Operation(summary = "Get all modules", description = "Retrieves a list of all modules")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved modules")
    })
    public ResponseEntity<ApiResponse<List<Module>>> getAllModules() {
        logger.debug("GET /api/v1/modules - Retrieving all modules");
        List<Module> modules = moduleService.getAllModules();
        return ResponseEntity.ok(ApiResponse.success("Modules retrieved successfully", modules));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get module by ID", description = "Retrieves a module by its ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Module found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Module not found")
    })
    public ResponseEntity<ApiResponse<Module>> getModuleById(
            @Parameter(description = "Module ID", required = true) @PathVariable UUID id) {
        logger.debug("GET /api/v1/modules/{} - Retrieving module", id);
        Module module = moduleService.getModuleById(id);
        return ResponseEntity.ok(ApiResponse.success("Module retrieved successfully", module));
    }

    @GetMapping("/{id}/students")
    @Operation(summary = "Get enrolled students", description = "Retrieves all students enrolled in a module")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Students retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Module not found")
    })
    public ResponseEntity<ApiResponse<List<Student>>> getEnrolledStudents(
            @Parameter(description = "Module ID", required = true) @PathVariable UUID id) {
        logger.debug("GET /api/v1/modules/{}/students - Retrieving enrolled students", id);
        List<Student> students = moduleService.getEnrolledStudents(id);
        return ResponseEntity.ok(ApiResponse.success("Enrolled students retrieved successfully", students));
    }

    @GetMapping("/{id}/teachers")
    @Operation(summary = "Get assigned teachers", description = "Retrieves all teachers assigned to a module")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Teachers retrieved successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Module not found")
    })
    public ResponseEntity<ApiResponse<List<Teacher>>> getAssignedTeachers(
            @Parameter(description = "Module ID", required = true) @PathVariable UUID id) {
        logger.debug("GET /api/v1/modules/{}/teachers - Retrieving assigned teachers", id);
        List<Teacher> teachers = moduleService.getAssignedTeachers(id);
        return ResponseEntity.ok(ApiResponse.success("Assigned teachers retrieved successfully", teachers));
    }

    @PostMapping
    @Operation(summary = "Create module", description = "Creates a new module")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Module created successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Module>> createModule(@Valid @RequestBody Module module) {
        logger.debug("POST /api/v1/modules - Creating new module");
        Module createdModule = moduleService.createModule(module);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Module created successfully", createdModule));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update module", description = "Updates an existing module")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Module updated successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Module not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Module>> updateModule(
            @Parameter(description = "Module ID", required = true) @PathVariable UUID id,
            @Valid @RequestBody Module moduleDetails) {
        logger.debug("PUT /api/v1/modules/{} - Updating module", id);
        Module updatedModule = moduleService.updateModule(id, moduleDetails);
        return ResponseEntity.ok(ApiResponse.success("Module updated successfully", updatedModule));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete module", description = "Deletes a module by ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Module deleted successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Module not found")
    })
    public ResponseEntity<ApiResponse<Void>> deleteModule(
            @Parameter(description = "Module ID", required = true) @PathVariable UUID id) {
        logger.debug("DELETE /api/v1/modules/{} - Deleting module", id);
        moduleService.deleteModule(id);
        return ResponseEntity.ok(ApiResponse.success("Module deleted successfully", null));
    }
}
