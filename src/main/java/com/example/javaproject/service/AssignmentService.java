package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Assignment;
import com.example.javaproject.model.Module;
import com.example.javaproject.model.Teacher;
import com.example.javaproject.repository.AssignmentRepository;
import com.example.javaproject.repository.ModuleRepository;
import com.example.javaproject.repository.TeacherRepository;
import org.hibernate.Hibernate;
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
 * Service for assignment management operations.
 */
@Service
public class AssignmentService {
    
    private static final Logger logger = LoggerFactory.getLogger(AssignmentService.class);
    
    private final AssignmentRepository assignmentRepository;
    private final ModuleRepository moduleRepository;
    private final TeacherRepository teacherRepository;
    private final Path fileStorageLocation;

    public AssignmentService(AssignmentRepository assignmentRepository,
                            ModuleRepository moduleRepository,
                            TeacherRepository teacherRepository,
                            @Value("${file.upload-dir:uploads}") String uploadDir) {
        this.assignmentRepository = assignmentRepository;
        this.moduleRepository = moduleRepository;
        this.teacherRepository = teacherRepository;
        this.fileStorageLocation = Paths.get(uploadDir, "assignments").toAbsolutePath().normalize();
        
        try {
            Files.createDirectories(this.fileStorageLocation);
            logger.info("Assignment file directory created/verified: {}", this.fileStorageLocation);
        } catch (IOException ex) {
            logger.error("Could not create assignment file directory.", ex);
            throw new RuntimeException("Could not create assignment file directory.", ex);
        }
    }

    /**
     * Forces initialization of lazy-loaded entities in an assignment.
     */
    private void initializeAssignment(Assignment assignment) {
        if (assignment.getModule() != null) {
            Hibernate.initialize(assignment.getModule());
            assignment.getModule().getNom(); // Force access
            if (assignment.getModule().getFiliere() != null) {
                Hibernate.initialize(assignment.getModule().getFiliere());
            }
        }
        if (assignment.getCreatedBy() != null) {
            Hibernate.initialize(assignment.getCreatedBy());
            assignment.getCreatedBy().getNom(); // Force access
        }
    }

    /**
     * Retrieves all assignments.
     */
    @Transactional(readOnly = true)
    public List<Assignment> getAllAssignments() {
        logger.debug("Retrieving all assignments");
        List<Assignment> assignments = assignmentRepository.findAll();
        logger.info("Retrieved {} assignments", assignments.size());
        return assignments;
    }

    /**
     * Retrieves an assignment by ID.
     */
    @Transactional(readOnly = true)
    public Assignment getAssignmentById(UUID id) {
        logger.debug("Retrieving assignment with ID: {}", id);
        return assignmentRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Assignment not found with ID: {}", id);
                    return new ResourceNotFoundException("Assignment", "id", id);
                });
    }

    /**
     * Retrieves assignments by module.
     */
    @Transactional(readOnly = true)
    public List<Assignment> getAssignmentsByModule(UUID moduleId) {
        logger.debug("Retrieving assignments for module: {}", moduleId);
        return assignmentRepository.findByModuleIdAndIsActiveTrue(moduleId);
    }

    /**
     * Retrieves assignments created by a teacher.
     */
    @Transactional(readOnly = true)
    public List<Assignment> getAssignmentsByTeacher(UUID teacherId) {
        logger.debug("Retrieving assignments for teacher: {}", teacherId);
        return assignmentRepository.findByCreatedByIdAndIsActiveTrue(teacherId);
    }

    /**
     * Creates a new assignment.
     */
    @Transactional
    public Assignment createAssignment(Assignment assignment, UUID moduleId, UUID teacherId) {
        logger.debug("Creating assignment for module: {}", moduleId);
        
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module", "id", moduleId));
        
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", teacherId));
        
        assignment.setModule(module);
        assignment.setCreatedBy(teacher);
        
        Assignment savedAssignment = assignmentRepository.save(assignment);
        initializeAssignment(savedAssignment);
        logger.info("Assignment created successfully with ID: {}", savedAssignment.getId());
        return savedAssignment;
    }

    /**
     * Creates a new assignment with file attachment.
     */
    @Transactional
    public Assignment createAssignmentWithFile(Assignment assignment, UUID moduleId, UUID teacherId, MultipartFile file) throws IOException {
        logger.debug("Creating assignment with file for module: {}", moduleId);
        
        Module module = moduleRepository.findById(moduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Module", "id", moduleId));
        
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", teacherId));
        
        assignment.setModule(module);
        assignment.setCreatedBy(teacher);
        
        // Save file if provided
        if (file != null && !file.isEmpty()) {
            String originalFilename = file.getOriginalFilename();
            String fileExtension = originalFilename != null && originalFilename.contains(".") 
                ? originalFilename.substring(originalFilename.lastIndexOf(".")) 
                : "";
            String storedFilename = UUID.randomUUID().toString() + fileExtension;
            Path targetLocation = this.fileStorageLocation.resolve(storedFilename);
            
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
            
            assignment.setAttachmentFileName(originalFilename);
            assignment.setAttachmentFileUrl("/api/v1/assignments/files/" + storedFilename);
            assignment.setAttachmentFileSize(file.getSize());
            assignment.setAttachmentFileType(file.getContentType());
            
            logger.info("Assignment file saved: {} -> {}", originalFilename, storedFilename);
        }
        
        Assignment savedAssignment = assignmentRepository.save(assignment);
        initializeAssignment(savedAssignment);
        logger.info("Assignment with file created successfully with ID: {}", savedAssignment.getId());
        return savedAssignment;
    }

    /**
     * Loads an assignment file as a resource.
     */
    public Resource loadFileAsResource(String fileName) {
        try {
            Path filePath = this.fileStorageLocation.resolve(fileName).normalize();
            Resource resource = new UrlResource(filePath.toUri());
            if (resource.exists()) {
                return resource;
            } else {
                logger.warn("Assignment file not found: {}", fileName);
                throw new ResourceNotFoundException("File", "name", fileName);
            }
        } catch (Exception ex) {
            logger.error("Error loading assignment file: {}", fileName, ex);
            throw new ResourceNotFoundException("File", "name", fileName);
        }
    }

    /**
     * Updates an existing assignment.
     */
    @Transactional
    public Assignment updateAssignment(UUID id, Assignment assignmentDetails) {
        logger.debug("Updating assignment with ID: {}", id);
        Assignment assignment = getAssignmentById(id);
        
        assignment.setTitle(assignmentDetails.getTitle());
        assignment.setDescription(assignmentDetails.getDescription());
        assignment.setDueDate(assignmentDetails.getDueDate());
        assignment.setMaxPoints(assignmentDetails.getMaxPoints());
        assignment.setIsActive(assignmentDetails.getIsActive());
        assignment.setAllowsFileUpload(assignmentDetails.getAllowsFileUpload());
        assignment.setMaxFileSizeMB(assignmentDetails.getMaxFileSizeMB());
        assignment.setAllowedFileTypes(assignmentDetails.getAllowedFileTypes());
        
        Assignment updatedAssignment = assignmentRepository.save(assignment);
        logger.info("Assignment updated successfully with ID: {}", updatedAssignment.getId());
        return updatedAssignment;
    }

    /**
     * Deletes an assignment by ID.
     */
    @Transactional
    public void deleteAssignment(UUID id) {
        logger.debug("Deleting assignment with ID: {}", id);
        if (!assignmentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Assignment", "id", id);
        }
        assignmentRepository.deleteById(id);
        logger.info("Assignment deleted successfully with ID: {}", id);
    }
}
