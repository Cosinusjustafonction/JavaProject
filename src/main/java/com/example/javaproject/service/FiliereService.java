package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.exception.ResourceAlreadyExistsException;
import com.example.javaproject.model.Filiere;
import com.example.javaproject.repository.FiliereRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service for filière management operations.
 */
@Service
public class FiliereService {
    
    private static final Logger logger = LoggerFactory.getLogger(FiliereService.class);
    
    private final FiliereRepository filiereRepository;

    public FiliereService(FiliereRepository filiereRepository) {
        this.filiereRepository = filiereRepository;
    }

    /**
     * Retrieves all filières.
     *
     * @return list of all filières
     */
    @Transactional(readOnly = true)
    public List<Filiere> getAllFilieres() {
        logger.debug("Retrieving all filières");
        List<Filiere> filieres = filiereRepository.findAll();
        logger.info("Retrieved {} filières", filieres.size());
        return filieres;
    }

    /**
     * Retrieves active filières only.
     *
     * @return list of active filières
     */
    @Transactional(readOnly = true)
    public List<Filiere> getActiveFilieres() {
        logger.debug("Retrieving active filières");
        List<Filiere> filieres = filiereRepository.findAll().stream()
                .filter(f -> f.getIsActive() != null && f.getIsActive())
                .toList();
        logger.info("Retrieved {} active filières", filieres.size());
        return filieres;
    }

    /**
     * Retrieves a filière by ID.
     *
     * @param id the filière ID
     * @return the filière
     * @throws ResourceNotFoundException if filière not found
     */
    @Transactional(readOnly = true)
    public Filiere getFiliereById(UUID id) {
        logger.debug("Retrieving filière with ID: {}", id);
        return filiereRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Filière not found with ID: {}", id);
                    return new ResourceNotFoundException("Filière", "id", id);
                });
    }

    /**
     * Creates a new filière.
     *
     * @param filiere the filière to create
     * @return the created filière
     * @throws ResourceAlreadyExistsException if filière with same name already exists
     */
    @Transactional
    public Filiere createFiliere(Filiere filiere) {
        logger.debug("Creating new filière: {}", filiere.getNom());
        
        if (filiereRepository.existsByNom(filiere.getNom())) {
            logger.warn("Filière already exists with name: {}", filiere.getNom());
            throw new ResourceAlreadyExistsException("Filière", "nom", filiere.getNom());
        }
        
        Filiere savedFiliere = filiereRepository.save(filiere);
        logger.info("Filière created successfully with ID: {}", savedFiliere.getId());
        return savedFiliere;
    }

    /**
     * Updates an existing filière.
     *
     * @param id the filière ID
     * @param filiereDetails the updated filière details
     * @return the updated filière
     * @throws ResourceNotFoundException if filière not found
     */
    @Transactional
    public Filiere updateFiliere(UUID id, Filiere filiereDetails) {
        logger.debug("Updating filière with ID: {}", id);
        Filiere filiere = getFiliereById(id);
        
        // Check if name is being changed and if new name already exists
        if (!filiere.getNom().equals(filiereDetails.getNom()) && 
            filiereRepository.existsByNom(filiereDetails.getNom())) {
            logger.warn("Filière already exists with name: {}", filiereDetails.getNom());
            throw new ResourceAlreadyExistsException("Filière", "nom", filiereDetails.getNom());
        }
        
        filiere.setNom(filiereDetails.getNom());
        filiere.setDescription(filiereDetails.getDescription());
        filiere.setIsActive(filiereDetails.getIsActive());
        
        Filiere updatedFiliere = filiereRepository.save(filiere);
        logger.info("Filière updated successfully with ID: {}", updatedFiliere.getId());
        return updatedFiliere;
    }

    /**
     * Deletes a filière by ID.
     *
     * @param id the filière ID
     * @throws ResourceNotFoundException if filière not found
     */
    @Transactional
    public void deleteFiliere(UUID id) {
        logger.debug("Deleting filière with ID: {}", id);
        if (!filiereRepository.existsById(id)) {
            logger.warn("Attempted to delete non-existent filière with ID: {}", id);
            throw new ResourceNotFoundException("Filière", "id", id);
        }
        filiereRepository.deleteById(id);
        logger.info("Filière deleted successfully with ID: {}", id);
    }
}
