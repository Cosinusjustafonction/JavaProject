package com.example.javaproject.service;

import com.example.javaproject.exception.BusinessException;
import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Assignment;
import com.example.javaproject.model.AssignmentSubmission;
import com.example.javaproject.model.Student;
import com.example.javaproject.model.SubmissionStatus;
import com.example.javaproject.model.Teacher;
import com.example.javaproject.repository.AssignmentRepository;
import com.example.javaproject.repository.AssignmentSubmissionRepository;
import com.example.javaproject.repository.StudentRepository;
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
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Service for assignment submission management operations.
 */
@Service
public class AssignmentSubmissionService {
    
    private static final Logger logger = LoggerFactory.getLogger(AssignmentSubmissionService.class);
    
    private final AssignmentSubmissionRepository submissionRepository;
    private final AssignmentRepository assignmentRepository;
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final Path fileStorageLocation;

    public AssignmentSubmissionService(AssignmentSubmissionRepository submissionRepository,
                                       AssignmentRepository assignmentRepository,
                                       StudentRepository studentRepository,
                                       TeacherRepository teacherRepository,
                                       @Value("${file.upload-dir:uploads}") String uploadDir) {
        this.submissionRepository = submissionRepository;
        this.assignmentRepository = assignmentRepository;
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.fileStorageLocation = Paths.get(uploadDir, "submissions").toAbsolutePath().normalize();
        
        try {
            Files.createDirectories(this.fileStorageLocation);
            logger.info("Assignment submission file directory created/verified: {}", this.fileStorageLocation);
        } catch (IOException ex) {
            logger.error("Could not create the directory where submitted files will be stored.", ex);
            throw new RuntimeException("Could not create the directory where submitted files will be stored.", ex);
        }
    }

    /**
     * Submits an assignment with file upload.
     */
    @Transactional
    public AssignmentSubmission submitAssignment(MultipartFile file, UUID assignmentId, UUID studentId) throws IOException {
        logger.debug("Submitting assignment {} for student {}", assignmentId, studentId);
        
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResourceNotFoundException("Assignment", "id", assignmentId));
        
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));
        
        // Check if assignment is still active
        if (!assignment.getIsActive()) {
            throw new BusinessException("This assignment is no longer active");
        }
        
        // Check if already submitted
        Optional<AssignmentSubmission> existingSubmission = submissionRepository.findByAssignmentIdAndStudentId(assignmentId, studentId);
        if (existingSubmission.isPresent()) {
            throw new BusinessException("You have already submitted this assignment. Please update your existing submission.");
        }
        
        // Check due date
        LocalDateTime now = LocalDateTime.now();
        boolean isLate = now.isAfter(assignment.getDueDate());
        
        // Validate file if required
        if (assignment.getAllowsFileUpload() && (file == null || file.isEmpty())) {
            throw new BusinessException("File upload is required for this assignment");
        }
        
        // Validate file size
        if (file != null && !file.isEmpty()) {
            long maxSizeBytes = (assignment.getMaxFileSizeMB() != null ? assignment.getMaxFileSizeMB() : 10) * 1024 * 1024;
            if (file.getSize() > maxSizeBytes) {
                throw new BusinessException(String.format("File size exceeds maximum allowed size of %d MB", assignment.getMaxFileSizeMB()));
            }
        }
        
        // Save file if provided
        String storedFilename = null;
        String fileUrl = null;
        if (file != null && !file.isEmpty()) {
            String originalFilename = file.getOriginalFilename();
            String fileExtension = originalFilename != null && originalFilename.contains(".") 
                ? originalFilename.substring(originalFilename.lastIndexOf(".")) 
                : "";
            storedFilename = UUID.randomUUID().toString() + fileExtension;
            Path targetLocation = this.fileStorageLocation.resolve(storedFilename);
            
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
            fileUrl = "/api/v1/assignments/submissions/files/" + storedFilename;
        }
        
        // Create submission
        AssignmentSubmission submission = new AssignmentSubmission();
        submission.setAssignment(assignment);
        submission.setStudent(student);
        submission.setSubmittedFileName(file != null ? file.getOriginalFilename() : null);
        submission.setSubmittedFileUrl(fileUrl);
        submission.setSubmittedFileSize(file != null ? file.getSize() : null);
        submission.setSubmittedFileType(file != null ? file.getContentType() : null);
        submission.setIsLate(isLate);
        submission.setStatus(isLate ? SubmissionStatus.LATE : SubmissionStatus.SUBMITTED);
        
        AssignmentSubmission savedSubmission = submissionRepository.save(submission);
        logger.info("Assignment submission created successfully with ID: {}", savedSubmission.getId());
        return savedSubmission;
    }

    /**
     * Updates an existing submission (resubmission).
     */
    @Transactional
    public AssignmentSubmission updateSubmission(MultipartFile file, UUID submissionId) throws IOException {
        logger.debug("Updating submission with ID: {}", submissionId);
        
        AssignmentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("AssignmentSubmission", "id", submissionId));
        
        Assignment assignment = submission.getAssignment();
        
        // Check if assignment is still active
        if (!assignment.getIsActive()) {
            throw new BusinessException("This assignment is no longer active");
        }
        
        // Check due date for late submission
        LocalDateTime now = LocalDateTime.now();
        boolean isLate = now.isAfter(assignment.getDueDate());
        
        // Handle file update
        if (file != null && !file.isEmpty()) {
            // Validate file size
            long maxSizeBytes = (assignment.getMaxFileSizeMB() != null ? assignment.getMaxFileSizeMB() : 10) * 1024 * 1024;
            if (file.getSize() > maxSizeBytes) {
                throw new BusinessException(String.format("File size exceeds maximum allowed size of %d MB", assignment.getMaxFileSizeMB()));
            }
            
            // Delete old file if exists
            if (submission.getSubmittedFileUrl() != null) {
                try {
                    String oldFileName = submission.getSubmittedFileUrl().substring(submission.getSubmittedFileUrl().lastIndexOf("/") + 1);
                    Path oldFile = this.fileStorageLocation.resolve(oldFileName);
                    Files.deleteIfExists(oldFile);
                } catch (Exception e) {
                    logger.warn("Could not delete old submission file", e);
                }
            }
            
            // Save new file
            String originalFilename = file.getOriginalFilename();
            String fileExtension = originalFilename != null && originalFilename.contains(".") 
                ? originalFilename.substring(originalFilename.lastIndexOf(".")) 
                : "";
            String storedFilename = UUID.randomUUID().toString() + fileExtension;
            Path targetLocation = this.fileStorageLocation.resolve(storedFilename);
            
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
            
            submission.setSubmittedFileName(originalFilename);
            submission.setSubmittedFileUrl("/api/v1/assignments/submissions/files/" + storedFilename);
            submission.setSubmittedFileSize(file.getSize());
            submission.setSubmittedFileType(file.getContentType());
        }
        
        submission.setIsLate(isLate);
        submission.setStatus(isLate ? SubmissionStatus.LATE : SubmissionStatus.SUBMITTED);
        submission.setSubmissionDate(now);
        // Reset grade if resubmitting
        if (submission.getGrade() != null) {
            submission.setGrade(null);
            submission.setFeedback(null);
            submission.setGradedDate(null);
            submission.setGradedBy(null);
        }
        
        AssignmentSubmission updatedSubmission = submissionRepository.save(submission);
        logger.info("Assignment submission updated successfully with ID: {}", updatedSubmission.getId());
        return updatedSubmission;
    }

    /**
     * Grades a submission.
     */
    @Transactional
    public AssignmentSubmission gradeSubmission(UUID submissionId, java.math.BigDecimal grade, String feedback, UUID teacherId) {
        logger.debug("Grading submission with ID: {}", submissionId);
        
        AssignmentSubmission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResourceNotFoundException("AssignmentSubmission", "id", submissionId));
        
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", teacherId));
        
        // Validate grade
        if (grade != null) {
            Assignment assignment = submission.getAssignment();
            if (assignment.getMaxPoints() != null && grade.compareTo(java.math.BigDecimal.valueOf(assignment.getMaxPoints())) > 0) {
                throw new BusinessException("Grade cannot exceed maximum points: " + assignment.getMaxPoints());
            }
            if (grade.compareTo(java.math.BigDecimal.ZERO) < 0) {
                throw new BusinessException("Grade cannot be negative");
            }
        }
        
        submission.setGrade(grade);
        submission.setFeedback(feedback);
        submission.setGradedBy(teacher);
        submission.setGradedDate(LocalDateTime.now());
        submission.setStatus(SubmissionStatus.GRADED);
        
        AssignmentSubmission gradedSubmission = submissionRepository.save(submission);
        logger.info("Assignment submission graded successfully with ID: {}", gradedSubmission.getId());
        return gradedSubmission;
    }

    /**
     * Retrieves submissions for an assignment.
     */
    @Transactional(readOnly = true)
    public List<AssignmentSubmission> getSubmissionsByAssignment(UUID assignmentId) {
        logger.debug("Retrieving submissions for assignment: {}", assignmentId);
        return submissionRepository.findByAssignmentId(assignmentId);
    }

    /**
     * Retrieves submissions by a student.
     */
    @Transactional(readOnly = true)
    public List<AssignmentSubmission> getSubmissionsByStudent(UUID studentId) {
        logger.debug("Retrieving submissions for student: {}", studentId);
        return submissionRepository.findByStudentId(studentId);
    }

    /**
     * Retrieves a submission by ID.
     */
    @Transactional(readOnly = true)
    public AssignmentSubmission getSubmissionById(UUID id) {
        logger.debug("Retrieving submission with ID: {}", id);
        return submissionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("AssignmentSubmission", "id", id));
    }

    /**
     * Gets a student's submission for a specific assignment.
     */
    @Transactional(readOnly = true)
    public Optional<AssignmentSubmission> getSubmissionByAssignmentAndStudent(UUID assignmentId, UUID studentId) {
        logger.debug("Retrieving submission for assignment {} and student {}", assignmentId, studentId);
        return submissionRepository.findByAssignmentIdAndStudentId(assignmentId, studentId);
    }

    /**
     * Loads a submitted file as a resource.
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
}
