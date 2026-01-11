package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Module;
import com.example.javaproject.model.Student;
import com.example.javaproject.model.Teacher;
import com.example.javaproject.model.Affectation;
import com.example.javaproject.repository.ModuleRepository;
import com.example.javaproject.repository.StudentRepository;
import com.example.javaproject.repository.AffectationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Service for module management operations.
 */
@Service
public class ModuleService {
    
    private static final Logger logger = LoggerFactory.getLogger(ModuleService.class);
    
    private final ModuleRepository moduleRepository;
    private final StudentRepository studentRepository;
    private final AffectationRepository affectationRepository;

    public ModuleService(ModuleRepository moduleRepository,
                        StudentRepository studentRepository,
                        AffectationRepository affectationRepository) {
        this.moduleRepository = moduleRepository;
        this.studentRepository = studentRepository;
        this.affectationRepository = affectationRepository;
    }

    /**
     * Retrieves all modules.
     *
     * @return list of all modules
     */
    @Transactional(readOnly = true)
    public List<Module> getAllModules() {
        logger.debug("Retrieving all modules");
        List<Module> modules = moduleRepository.findAll();
        logger.info("Retrieved {} modules", modules.size());
        return modules;
    }

    /**
     * Retrieves a module by ID.
     *
     * @param id the module ID
     * @return the module
     * @throws ResourceNotFoundException if module not found
     */
    @Transactional(readOnly = true)
    public Module getModuleById(UUID id) {
        logger.debug("Retrieving module with ID: {}", id);
        return moduleRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Module not found with ID: {}", id);
                    return new ResourceNotFoundException("Module", "id", id);
                });
    }

    /**
     * Retrieves enrolled students for a module.
     *
     * @param moduleId the module ID
     * @return list of enrolled students
     */
    @Transactional(readOnly = true)
    public List<Student> getEnrolledStudents(UUID moduleId) {
        logger.debug("Retrieving enrolled students for module: {}", moduleId);
        List<Affectation> affectations = affectationRepository.findByModuleId(moduleId);
        List<Student> students = affectations.stream()
                .flatMap(a -> studentRepository.findByGroupe(a.getGroupeId()).stream())
                .distinct()
                .collect(Collectors.toList());
        logger.info("Retrieved {} enrolled students for module: {}", students.size(), moduleId);
        return students;
    }

    /**
     * Retrieves assigned teachers for a module.
     *
     * @param moduleId the module ID
     * @return list of assigned teachers
     */
    @Transactional(readOnly = true)
    public List<Teacher> getAssignedTeachers(UUID moduleId) {
        logger.debug("Retrieving assigned teachers for module: {}", moduleId);
        List<Affectation> affectations = affectationRepository.findByModuleId(moduleId);
        List<Teacher> teachers = affectations.stream()
                .map(Affectation::getEnseignant)
                .distinct()
                .collect(Collectors.toList());
        logger.info("Retrieved {} assigned teachers for module: {}", teachers.size(), moduleId);
        return teachers;
    }

    /**
     * Creates a new module.
     *
     * @param module the module to create
     * @return the created module
     */
    @Transactional
    public Module createModule(Module module) {
        logger.debug("Creating new module: {}", module.getNom());
        Module savedModule = moduleRepository.save(module);
        logger.info("Module created successfully with ID: {}", savedModule.getId());
        return savedModule;
    }

    /**
     * Updates an existing module.
     *
     * @param id the module ID
     * @param moduleDetails the updated module details
     * @return the updated module
     * @throws ResourceNotFoundException if module not found
     */
    @Transactional
    public Module updateModule(UUID id, Module moduleDetails) {
        logger.debug("Updating module with ID: {}", id);
        Module module = getModuleById(id);
        
        module.setNom(moduleDetails.getNom());
        module.setFiliere(moduleDetails.getFiliere());
        module.setSemestre(moduleDetails.getSemestre());
        module.setVolumeHoraire(moduleDetails.getVolumeHoraire());
        module.setCompetencesRequises(moduleDetails.getCompetencesRequises());
        module.setEnseignantResponsable(moduleDetails.getEnseignantResponsable());
        module.setStatut(moduleDetails.getStatut());
        
        Module updatedModule = moduleRepository.save(module);
        logger.info("Module updated successfully with ID: {}", updatedModule.getId());
        return updatedModule;
    }

    /**
     * Deletes a module by ID.
     *
     * @param id the module ID
     * @throws ResourceNotFoundException if module not found
     */
    @Transactional
    public void deleteModule(UUID id) {
        logger.debug("Deleting module with ID: {}", id);
        if (!moduleRepository.existsById(id)) {
            logger.warn("Attempted to delete non-existent module with ID: {}", id);
            throw new ResourceNotFoundException("Module", "id", id);
        }
        moduleRepository.deleteById(id);
        logger.info("Module deleted successfully with ID: {}", id);
    }
}
