package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.CourseResource;
import com.example.javaproject.service.CourseResourceService;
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

import java.io.IOException;
import java.net.URLConnection;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

/**
 * REST controller for course resource management.
 */
@RestController
@RequestMapping("/api/v1/resources")
@Tag(name = "Course Resources", description = "Course resource management endpoints")
public class CourseResourceController {

    private static final Logger logger = LoggerFactory.getLogger(CourseResourceController.class);

    private final CourseResourceService courseResourceService;

    public CourseResourceController(CourseResourceService courseResourceService) {
        this.courseResourceService = courseResourceService;
    }

    @GetMapping("/module/{moduleId}")
    @Operation(summary = "Get visible resources by module", description = "Retrieves all visible resources for a module")
    public ResponseEntity<ApiResponse<List<CourseResource>>> getResourcesByModule(
            @Parameter(description = "Module ID") @PathVariable UUID moduleId) {
        logger.debug("GET /api/v1/resources/module/{} - Retrieving resources", moduleId);
        List<CourseResource> resources = courseResourceService.getVisibleResourcesByModule(moduleId);
        return ResponseEntity.ok(ApiResponse.success("Resources retrieved successfully", resources));
    }

    @GetMapping("/module/{moduleId}/all")
    @Operation(summary = "Get all resources by module", description = "Retrieves all resources for a module (for teachers)")
    public ResponseEntity<ApiResponse<List<CourseResource>>> getAllResourcesByModule(
            @Parameter(description = "Module ID") @PathVariable UUID moduleId) {
        logger.debug("GET /api/v1/resources/module/{}/all - Retrieving all resources", moduleId);
        List<CourseResource> resources = courseResourceService.getAllResourcesByModule(moduleId);
        return ResponseEntity.ok(ApiResponse.success("Resources retrieved successfully", resources));
    }

    @GetMapping("/teacher/{teacherId}")
    @Operation(summary = "Get resources by teacher", description = "Retrieves all resources uploaded by a teacher")
    public ResponseEntity<ApiResponse<List<CourseResource>>> getResourcesByTeacher(
            @Parameter(description = "Teacher ID") @PathVariable UUID teacherId) {
        logger.debug("GET /api/v1/resources/teacher/{} - Retrieving resources", teacherId);
        List<CourseResource> resources = courseResourceService.getResourcesByTeacher(teacherId);
        return ResponseEntity.ok(ApiResponse.success("Resources retrieved successfully", resources));
    }

    @PostMapping("/module/{moduleId}/teacher/{teacherId}")
    @Operation(summary = "Create resource", description = "Creates a new course resource with file upload")
    public ResponseEntity<ApiResponse<CourseResource>> createResource(
            @Parameter(description = "Module ID") @PathVariable UUID moduleId,
            @Parameter(description = "Teacher ID") @PathVariable UUID teacherId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "resourceType", defaultValue = "DOCUMENT") String resourceType,
            @RequestParam(value = "isVisible", defaultValue = "true") Boolean isVisible) {
        logger.debug("POST /api/v1/resources - Creating resource with file for module: {}", moduleId);
        try {
            CourseResource createdResource = courseResourceService.createResourceWithFile(
                file, title, description, resourceType, isVisible, moduleId, teacherId);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ApiResponse.success("Resource created successfully", createdResource));
        } catch (IOException ex) {
            logger.error("Error uploading file", ex);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(ApiResponse.error("Failed to upload file: " + ex.getMessage()));
        }
    }
    
    @GetMapping("/files/{fileName:.+}")
    @Operation(summary = "Download file", description = "Downloads an uploaded file")
    public ResponseEntity<Resource> downloadFile(
            @Parameter(description = "File name") @PathVariable String fileName) {
        logger.debug("GET /api/v1/resources/files/{} - Downloading file", fileName);
        try {
            Resource resource = courseResourceService.loadFileAsResource(fileName);
            
            String contentType = "application/octet-stream";
            String originalFilename = fileName;
            
            // Try to get original filename and content type from database
            try {
                CourseResource courseResource = courseResourceService.getResourceByFileName(fileName);
                if (courseResource != null) {
                    if (courseResource.getFileName() != null) {
                        originalFilename = courseResource.getFileName();
                    }
                    if (courseResource.getFileType() != null && !courseResource.getFileType().isEmpty()) {
                        contentType = courseResource.getFileType();
                    }
                }
            } catch (Exception e) {
                logger.debug("Could not find resource for filename: {}, using defaults", fileName);
            }
            
            // If still default, try to guess from filename
            if (contentType.equals("application/octet-stream")) {
                String guessedType = URLConnection.guessContentTypeFromName(originalFilename);
                if (guessedType != null) {
                    contentType = guessedType;
                }
            }
            
            // Encode filename for proper handling of special characters
            String encodedFilename = URLEncoder.encode(originalFilename, StandardCharsets.UTF_8)
                    .replace("+", "%20"); // Replace + with %20 for spaces
            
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

    @PutMapping("/{id}")
    @Operation(summary = "Update resource", description = "Updates an existing resource")
    public ResponseEntity<ApiResponse<CourseResource>> updateResource(
            @Parameter(description = "Resource ID") @PathVariable UUID id,
            @Valid @RequestBody CourseResource resourceDetails) {
        logger.debug("PUT /api/v1/resources/{} - Updating resource", id);
        CourseResource updatedResource = courseResourceService.updateResource(id, resourceDetails);
        return ResponseEntity.ok(ApiResponse.success("Resource updated successfully", updatedResource));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete resource", description = "Deletes a resource by ID")
    public ResponseEntity<ApiResponse<Void>> deleteResource(
            @Parameter(description = "Resource ID") @PathVariable UUID id) {
        logger.debug("DELETE /api/v1/resources/{} - Deleting resource", id);
        courseResourceService.deleteResource(id);
        return ResponseEntity.ok(ApiResponse.success("Resource deleted successfully", null));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get resource by ID", description = "Retrieves a resource by its ID")
    public ResponseEntity<ApiResponse<CourseResource>> getResourceById(
            @Parameter(description = "Resource ID") @PathVariable UUID id) {
        logger.debug("GET /api/v1/resources/{} - Retrieving resource", id);
        CourseResource resource = courseResourceService.getResourceById(id);
        return ResponseEntity.ok(ApiResponse.success("Resource retrieved successfully", resource));
    }
}
