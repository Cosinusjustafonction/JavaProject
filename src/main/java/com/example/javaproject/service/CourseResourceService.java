package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.CourseResource;
import com.example.javaproject.model.Module;
import com.example.javaproject.model.Teacher;
import com.example.javaproject.repository.CourseResourceRepository;
import com.example.javaproject.repository.ModuleRepository;
import com.example.javaproject.repository.TeacherRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

/**
 * Service for course resource management operations.
 */
@Service
public class CourseResourceService {
    
    private static final Logger logger = LoggerFactory.getLogger(CourseResourceService.class);
    
    private final CourseResourceRepository courseResourceRepository;
    private final ModuleRepository moduleRepository;
    private final TeacherRepository teacherRepository;
    private final Path fileStorageLocation;

    public CourseResourceService(CourseResourceRepository courseResourceRepository,
                                ModuleRepository moduleRepository,
                                TeacherRepository teacherRepository,
                                @Value("${file.upload-dir:uploads}") String uploadDir) {
        this.courseResourceRepository = courseResourceRepository;
        this.moduleRepository = moduleRepository;
        this.teacherRepository = teacherRepository;
        this.fileStorageLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        
        try {
            Files.createDirectories(this.fileStorageLocation);
            logger.info("File upload directory created/verified: {}", this.fileStorageLocation);
        } catch (IOException ex) {
            logger.error("Could not create the directory where the uploaded files will be stored.", ex);
            throw new RuntimeException("Could not create the directory where the uploaded files will be stored.", ex);
        }
    }

    /**
     * Retrieves all resources for a module (visible only for students).
     */
    @Transactional(readOnly = true)
    public List<CourseResource> getVisibleResourcesByModule(UUID moduleId) {
        logger.debug("Retrieving visible resources for module: {}", moduleId);
        return courseResourceRepository.findByModuleIdAndIsVisibleTrue(moduleId);
    }

    /**
     * Retrieves all resources for a module (for teachers).
     */
    @Transactional(readOnly = true)
    public List<CourseResource> getAllResourcesByModule(UUID moduleId) {
        logger.debug("Retrieving all resources for module: {}", moduleId);
        return courseResourceRepository.findByModuleId(moduleId);
    }

    /**
     * Retrieves all resources uploaded by a teacher.
     */
    @Transactional(readOnly = true)
    public List<CourseResource> getResourcesByTeacher(UUID teacherId) {
        logger.debug("Retrieving resources for teacher: {}", teacherId);
        return courseResourceRepository.findByUploadedById(teacherId);
    }

    /**
     * Creates a new course resource.
     */
    @Transactional
    public CourseResource createResource(CourseResource resource, UUID moduleId, UUID teacherId) {
        logger.debug("Creating resource for module: {}", moduleId);
        
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module", "id", moduleId));
        
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", teacherId));
        
        resource.setModule(module);
        resource.setUploadedBy(teacher);
        
        CourseResource savedResource = courseResourceRepository.save(resource);
        logger.info("Resource created successfully with ID: {}", savedResource.getId());
        return savedResource;
    }

    /**
     * Creates a new course resource with file upload.
     */
    @Transactional
    public CourseResource createResourceWithFile(MultipartFile file, String title, String description,
                                                  String resourceType, Boolean isVisible,
                                                  UUID moduleId, UUID teacherId) throws IOException {
        logger.debug("Creating resource with file for module: {}", moduleId);
        
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module", "id", moduleId));
        
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", teacherId));
        
        // Generate unique filename
        String originalFilename = file.getOriginalFilename();
        String fileExtension = originalFilename != null && originalFilename.contains(".") 
            ? originalFilename.substring(originalFilename.lastIndexOf(".")) 
            : "";
        String storedFilename = UUID.randomUUID().toString() + fileExtension;
        Path targetLocation = this.fileStorageLocation.resolve(storedFilename);
        
        // Copy file to target location
        Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
        
        // Create resource entity
        CourseResource resource = new CourseResource();
        resource.setTitle(title);
        resource.setDescription(description);
        resource.setFileName(originalFilename);
        resource.setFileUrl("/api/v1/resources/files/" + storedFilename);
        resource.setFileType(file.getContentType());
        resource.setFileSize(file.getSize());
        resource.setResourceType(resourceType != null ? com.example.javaproject.model.ResourceType.valueOf(resourceType) : com.example.javaproject.model.ResourceType.DOCUMENT);
        resource.setIsVisible(isVisible != null ? isVisible : true);
        resource.setModule(module);
        resource.setUploadedBy(teacher);
        
        CourseResource savedResource = courseResourceRepository.save(resource);
        logger.info("Resource with file created successfully with ID: {}", savedResource.getId());
        return savedResource;
    }

    /**
     * Loads a file as a resource.
     */
    public Resource loadFileAsResource(String fileName) {
        try {
            Path filePath = this.fileStorageLocation.resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists()) {
                return resource;
            } else {
                logger.warn("File not found: {}", fileName);
                throw new ResourceNotFoundException("File", "name", fileName);
            }
        } catch (Exception ex) {
            logger.error("Error loading file: {}", fileName, ex);
            throw new ResourceNotFoundException("File", "name", fileName);
        }
    }

    /**
     * Updates an existing resource.
     */
    @Transactional
    public CourseResource updateResource(UUID id, CourseResource resourceDetails) {
        logger.debug("Updating resource with ID: {}", id);
        CourseResource resource = courseResourceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CourseResource", "id", id));
        
        resource.setTitle(resourceDetails.getTitle());
        resource.setDescription(resourceDetails.getDescription());
        resource.setFileName(resourceDetails.getFileName());
        resource.setFileUrl(resourceDetails.getFileUrl());
        resource.setFileType(resourceDetails.getFileType());
        resource.setFileSize(resourceDetails.getFileSize());
        resource.setResourceType(resourceDetails.getResourceType());
        resource.setIsVisible(resourceDetails.getIsVisible());
        
        CourseResource updatedResource = courseResourceRepository.save(resource);
        logger.info("Resource updated successfully with ID: {}", updatedResource.getId());
        return updatedResource;
    }

    /**
     * Deletes a resource by ID.
     */
    @Transactional
    public void deleteResource(UUID id) {
        logger.debug("Deleting resource with ID: {}", id);
        if (!courseResourceRepository.existsById(id)) {
            throw new ResourceNotFoundException("CourseResource", "id", id);
        }
        courseResourceRepository.deleteById(id);
        logger.info("Resource deleted successfully with ID: {}", id);
    }

    /**
     * Gets a resource by ID.
     */
    @Transactional(readOnly = true)
    public CourseResource getResourceById(UUID id) {
        return courseResourceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CourseResource", "id", id));
    }

    /**
     * Gets a resource by file name (stored filename).
     */
    @Transactional(readOnly = true)
    public CourseResource getResourceByFileName(String fileName) {
        // Find resource where fileUrl contains the filename
        List<CourseResource> allResources = courseResourceRepository.findAll();
        return allResources.stream()
                .filter(resource -> resource.getFileUrl() != null && resource.getFileUrl().contains(fileName))
                .findFirst()
                .orElse(null);
    }
}
