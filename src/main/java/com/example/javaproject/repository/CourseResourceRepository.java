package com.example.javaproject.repository;

import com.example.javaproject.model.CourseResource;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

/**
 * Repository for CourseResource entity operations.
 */
@Repository
public interface CourseResourceRepository extends JpaRepository<CourseResource, UUID> {
    
    @EntityGraph(attributePaths = {"module", "module.filiere", "uploadedBy"})
    @Query("SELECT cr FROM CourseResource cr WHERE cr.module.id = :moduleId")
    List<CourseResource> findByModuleId(@Param("moduleId") UUID moduleId);
    
    List<CourseResource> findByUploadedById(UUID teacherId);
    
    @EntityGraph(attributePaths = {"module", "module.filiere", "uploadedBy"})
    @Query("SELECT cr FROM CourseResource cr WHERE cr.module.id = :moduleId AND cr.isVisible = true")
    List<CourseResource> findByModuleIdAndIsVisibleTrue(@Param("moduleId") UUID moduleId);
    
    List<CourseResource> findByUploadedByIdAndModuleId(UUID teacherId, UUID moduleId);
}
