package com.example.javaproject.repository;

import com.example.javaproject.model.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository for Assignment entity operations.
 */
@Repository
public interface AssignmentRepository extends JpaRepository<Assignment, UUID> {
    
    List<Assignment> findByModuleId(UUID moduleId);
    
    List<Assignment> findByCreatedById(UUID teacherId);
    
    List<Assignment> findByModuleIdAndIsActiveTrue(UUID moduleId);
    
    List<Assignment> findByCreatedByIdAndIsActiveTrue(UUID teacherId);
}
