package com.example.javaproject.repository;

import com.example.javaproject.model.AssignmentSubmission;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

/**
 * Repository for AssignmentSubmission entity operations.
 */
@Repository
public interface AssignmentSubmissionRepository extends JpaRepository<AssignmentSubmission, UUID> {
    
    @EntityGraph(attributePaths = {"assignment", "assignment.module", "student", "gradedBy"})
    List<AssignmentSubmission> findByAssignmentId(UUID assignmentId);
    
    @EntityGraph(attributePaths = {"assignment", "assignment.module", "student", "gradedBy"})
    List<AssignmentSubmission> findByStudentId(UUID studentId);
    
    @EntityGraph(attributePaths = {"assignment", "assignment.module", "student", "gradedBy"})
    Optional<AssignmentSubmission> findByAssignmentIdAndStudentId(UUID assignmentId, UUID studentId);
    
    List<AssignmentSubmission> findByAssignmentIdAndStatus(UUID assignmentId, com.example.javaproject.model.SubmissionStatus status);
    
    List<AssignmentSubmission> findByStudentIdAndStatus(UUID studentId, com.example.javaproject.model.SubmissionStatus status);
}
