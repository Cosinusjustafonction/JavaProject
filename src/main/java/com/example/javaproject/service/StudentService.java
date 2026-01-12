package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Student;
import com.example.javaproject.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service for student management operations.
 */
@Service
public class StudentService {
    
    private static final Logger logger = LoggerFactory.getLogger(StudentService.class);
    
    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    /**
     * Retrieves all students.
     *
     * @return list of all students
     */
    @Transactional(readOnly = true)
    public List<Student> getAllStudents() {
        logger.debug("Retrieving all students");
        List<Student> students = studentRepository.findAll();
        logger.info("Retrieved {} students", students.size());
        return students;
    }

    /**
     * Retrieves a student by ID.
     *
     * @param id the student ID
     * @return the student
     * @throws ResourceNotFoundException if student not found
     */
    @Transactional(readOnly = true)
    public Student getStudentById(UUID id) {
        logger.debug("Retrieving student with ID: {}", id);
        return studentRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Student not found with ID: {}", id);
                    return new ResourceNotFoundException("Student", "id", id);
                });
    }

    /**
     * Creates a new student.
     *
     * @param student the student to create
     * @return the created student
     */
    @Transactional
    public Student createStudent(Student student) {
        logger.debug("Creating new student: {} {}", student.getNom(), student.getPrenom());
        Student savedStudent = studentRepository.save(student);
        logger.info("Student created successfully with ID: {}", savedStudent.getId());
        return savedStudent;
    }

    /**
     * Updates an existing student.
     *
     * @param id the student ID
     * @param studentDetails the updated student details
     * @return the updated student
     * @throws ResourceNotFoundException if student not found
     */
    @Transactional
    public Student updateStudent(UUID id, Student studentDetails) {
        logger.debug("Updating student with ID: {}", id);
        Student student = getStudentById(id);
        
        student.setNom(studentDetails.getNom());
        student.setPrenom(studentDetails.getPrenom());
        student.setEmail(studentDetails.getEmail());
        student.setFiliere(studentDetails.getFiliere());
        student.setGroupe(studentDetails.getGroupe());
        student.setStatut(studentDetails.getStatut());
        
        Student updatedStudent = studentRepository.save(student);
        logger.info("Student updated successfully with ID: {}", updatedStudent.getId());
        return updatedStudent;
    }

    /**
     * Deletes a student by ID.
     *
     * @param id the student ID
     * @throws ResourceNotFoundException if student not found
     */
    @Transactional
    public void deleteStudent(UUID id) {
        logger.debug("Deleting student with ID: {}", id);
        if (!studentRepository.existsById(id)) {
            logger.warn("Attempted to delete non-existent student with ID: {}", id);
            throw new ResourceNotFoundException("Student", "id", id);
        }
        studentRepository.deleteById(id);
        logger.info("Student deleted successfully with ID: {}", id);
    }

    /**
     * Retrieves students by group.
     *
     * @param groupe the group name
     * @return list of students in the group
     */
    @Transactional(readOnly = true)
    public List<Student> getStudentsByGroup(String groupe) {
        logger.debug("Retrieving students by group: {}", groupe);
        List<Student> students = studentRepository.findByGroupe(groupe);
        logger.info("Retrieved {} students in group {}", students.size(), groupe);
        return students;
    }
}
