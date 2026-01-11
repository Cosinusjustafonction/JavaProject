package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Affectation;
import com.example.javaproject.repository.AffectationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service for affectation (assignment) management operations.
 */
@Service
public class AffectationService {
    
    private static final Logger logger = LoggerFactory.getLogger(AffectationService.class);
    
    private final AffectationRepository affectationRepository;

    public AffectationService(AffectationRepository affectationRepository) {
        this.affectationRepository = affectationRepository;
    }

    /**
     * Retrieves all affectations.
     *
     * @return list of all affectations
     */
    @Transactional(readOnly = true)
    public List<Affectation> getAllAffectations() {
        logger.debug("Retrieving all affectations");
        List<Affectation> affectations = affectationRepository.findAll();
        logger.info("Retrieved {} affectations", affectations.size());
        return affectations;
    }

    /**
     * Retrieves an affectation by ID.
     *
     * @param id the affectation ID
     * @return the affectation
     * @throws ResourceNotFoundException if affectation not found
     */
    @Transactional(readOnly = true)
    public Affectation getAffectationById(UUID id) {
        logger.debug("Retrieving affectation with ID: {}", id);
        return affectationRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Affectation not found with ID: {}", id);
                    return new ResourceNotFoundException("Affectation", "id", id);
                });
    }

    /**
     * Creates a new affectation.
     *
     * @param affectation the affectation to create
     * @return the created affectation
     */
    @Transactional
    public Affectation createAffectation(Affectation affectation) {
        logger.debug("Creating new affectation");
        Affectation savedAffectation = affectationRepository.save(affectation);
        logger.info("Affectation created successfully with ID: {}", savedAffectation.getId());
        return savedAffectation;
    }

    /**
     * Retrieves affectations by module ID.
     *
     * @param moduleId the module ID
     * @return list of affectations for the module
     */
    @Transactional(readOnly = true)
    public List<Affectation> getAffectationsByModule(UUID moduleId) {
        logger.debug("Retrieving affectations for module: {}", moduleId);
        List<Affectation> affectations = affectationRepository.findByModuleId(moduleId);
        logger.info("Retrieved {} affectations for module: {}", affectations.size(), moduleId);
        return affectations;
    }

    /**
     * Retrieves affectations by teacher ID.
     *
     * @param teacherId the teacher ID
     * @return list of affectations for the teacher
     */
    @Transactional(readOnly = true)
    public List<Affectation> getAffectationsByTeacher(UUID teacherId) {
        logger.debug("Retrieving affectations for teacher: {}", teacherId);
        List<Affectation> affectations = affectationRepository.findByEnseignantId(teacherId);
        logger.info("Retrieved {} affectations for teacher: {}", affectations.size(), teacherId);
        return affectations;
    }

    /**
     * Updates an existing affectation.
     *
     * @param id the affectation ID
     * @param affectationDetails the updated affectation details
     * @return the updated affectation
     * @throws ResourceNotFoundException if affectation not found
     */
    @Transactional
    public Affectation updateAffectation(UUID id, Affectation affectationDetails) {
        logger.debug("Updating affectation with ID: {}", id);
        Affectation affectation = getAffectationById(id);
        
        affectation.setEnseignant(affectationDetails.getEnseignant());
        affectation.setModule(affectationDetails.getModule());
        affectation.setGroupeId(affectationDetails.getGroupeId());
        affectation.setSemestre(affectationDetails.getSemestre());
        affectation.setAnneeAcademique(affectationDetails.getAnneeAcademique());
        affectation.setHeuresAssignees(affectationDetails.getHeuresAssignees());
        
        Affectation updatedAffectation = affectationRepository.save(affectation);
        logger.info("Affectation updated successfully with ID: {}", updatedAffectation.getId());
        return updatedAffectation;
    }

    /**
     * Deletes an affectation by ID.
     *
     * @param id the affectation ID
     * @throws ResourceNotFoundException if affectation not found
     */
    @Transactional
    public void deleteAffectation(UUID id) {
        logger.debug("Deleting affectation with ID: {}", id);
        if (!affectationRepository.existsById(id)) {
            logger.warn("Attempted to delete non-existent affectation with ID: {}", id);
            throw new ResourceNotFoundException("Affectation", "id", id);
        }
        affectationRepository.deleteById(id);
        logger.info("Affectation deleted successfully with ID: {}", id);
    }
}
