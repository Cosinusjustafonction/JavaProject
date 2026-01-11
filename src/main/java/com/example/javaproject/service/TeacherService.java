package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Teacher;
import com.example.javaproject.repository.TeacherRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service for teacher management operations.
 */
@Service
public class TeacherService {
    
    private static final Logger logger = LoggerFactory.getLogger(TeacherService.class);
    
    private final TeacherRepository teacherRepository;

    public TeacherService(TeacherRepository teacherRepository) {
        this.teacherRepository = teacherRepository;
    }

    /**
     * Retrieves all teachers.
     *
     * @return list of all teachers
     */
    @Transactional(readOnly = true)
    public List<Teacher> getAllTeachers() {
        logger.debug("Retrieving all teachers");
        List<Teacher> teachers = teacherRepository.findAll();
        logger.info("Retrieved {} teachers", teachers.size());
        return teachers;
    }

    /**
     * Retrieves a teacher by ID.
     *
     * @param id the teacher ID
     * @return the teacher
     * @throws ResourceNotFoundException if teacher not found
     */
    @Transactional(readOnly = true)
    public Teacher getTeacherById(UUID id) {
        logger.debug("Retrieving teacher with ID: {}", id);
        return teacherRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Teacher not found with ID: {}", id);
                    return new ResourceNotFoundException("Teacher", "id", id);
                });
    }

    /**
     * Creates a new teacher.
     *
     * @param teacher the teacher to create
     * @return the created teacher
     */
    @Transactional
    public Teacher createTeacher(Teacher teacher) {
        logger.debug("Creating new teacher: {} {}", teacher.getNom(), teacher.getPrenom());
        Teacher savedTeacher = teacherRepository.save(teacher);
        logger.info("Teacher created successfully with ID: {}", savedTeacher.getId());
        return savedTeacher;
    }

    /**
     * Updates an existing teacher.
     *
     * @param id the teacher ID
     * @param teacherDetails the updated teacher details
     * @return the updated teacher
     * @throws ResourceNotFoundException if teacher not found
     */
    @Transactional
    public Teacher updateTeacher(UUID id, Teacher teacherDetails) {
        logger.debug("Updating teacher with ID: {}", id);
        Teacher teacher = getTeacherById(id);
        
        teacher.setNom(teacherDetails.getNom());
        teacher.setPrenom(teacherDetails.getPrenom());
        teacher.setEmail(teacherDetails.getEmail());
        teacher.setSpecialite(teacherDetails.getSpecialite());
        teacher.setCompetences(teacherDetails.getCompetences());
        teacher.setChargeHoraire(teacherDetails.getChargeHoraire());
        teacher.setStatusEmploi(teacherDetails.getStatusEmploi());
        
        Teacher updatedTeacher = teacherRepository.save(teacher);
        logger.info("Teacher updated successfully with ID: {}", updatedTeacher.getId());
        return updatedTeacher;
    }

    /**
     * Deletes a teacher by ID.
     *
     * @param id the teacher ID
     * @throws ResourceNotFoundException if teacher not found
     */
    @Transactional
    public void deleteTeacher(UUID id) {
        logger.debug("Deleting teacher with ID: {}", id);
        if (!teacherRepository.existsById(id)) {
            logger.warn("Attempted to delete non-existent teacher with ID: {}", id);
            throw new ResourceNotFoundException("Teacher", "id", id);
        }
        teacherRepository.deleteById(id);
        logger.info("Teacher deleted successfully with ID: {}", id);
    }
}
