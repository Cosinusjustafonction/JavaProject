package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Evaluation;
import com.example.javaproject.repository.EvaluationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Service for evaluation management operations.
 */
@Service
public class EvaluationService {
    
    private static final Logger logger = LoggerFactory.getLogger(EvaluationService.class);
    
    private final EvaluationRepository evaluationRepository;

    public EvaluationService(EvaluationRepository evaluationRepository) {
        this.evaluationRepository = evaluationRepository;
    }

    /**
     * Retrieves all evaluations.
     *
     * @return list of all evaluations
     */
    @Transactional(readOnly = true)
    public List<Evaluation> getAllEvaluations() {
        logger.debug("Retrieving all evaluations");
        List<Evaluation> evaluations = evaluationRepository.findAll();
        logger.info("Retrieved {} evaluations", evaluations.size());
        return evaluations;
    }

    /**
     * Retrieves evaluations by student ID.
     *
     * @param studentId the student ID
     * @return list of evaluations for the student
     */
    @Transactional(readOnly = true)
    public List<Evaluation> getEvaluationsByStudentId(UUID studentId) {
        logger.debug("Retrieving evaluations for student: {}", studentId);
        List<Evaluation> evaluations = evaluationRepository.findByEtudiantId(studentId);
        logger.info("Retrieved {} evaluations for student: {}", evaluations.size(), studentId);
        return evaluations;
    }

    /**
     * Retrieves an evaluation by ID.
     *
     * @param id the evaluation ID
     * @return the evaluation
     * @throws ResourceNotFoundException if evaluation not found
     */
    @Transactional(readOnly = true)
    public Evaluation getEvaluationById(UUID id) {
        logger.debug("Retrieving evaluation with ID: {}", id);
        return evaluationRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Evaluation not found with ID: {}", id);
                    return new ResourceNotFoundException("Evaluation", "id", id);
                });
    }

    /**
     * Saves an evaluation and calculates the final grade.
     * Calculation: TP (20%), DS (40%), Project (30%), Participation (10%)
     *
     * @param evaluation the evaluation to save
     * @return the saved evaluation with calculated final grade
     */
    @Transactional
    public Evaluation saveEvaluation(Evaluation evaluation) {
        logger.debug("Saving evaluation for student: {}", evaluation.getEtudiant());
        
        // Calculate final grade: TP (20%), DS (40%), Project (30%), Participation (10%)
        BigDecimal noteTp = evaluation.getNoteTp() != null ? evaluation.getNoteTp() : BigDecimal.ZERO;
        BigDecimal noteDs = evaluation.getNoteDs() != null ? evaluation.getNoteDs() : BigDecimal.ZERO;
        BigDecimal noteProjet = evaluation.getNoteProjet() != null ? evaluation.getNoteProjet() : BigDecimal.ZERO;
        BigDecimal participation = evaluation.getParticipation() != null ? evaluation.getParticipation() : BigDecimal.ZERO;

        BigDecimal finalGrade = noteTp.multiply(new BigDecimal("0.2"))
                .add(noteDs.multiply(new BigDecimal("0.4")))
                .add(noteProjet.multiply(new BigDecimal("0.3")))
                .add(participation.multiply(new BigDecimal("0.1")));
        
        evaluation.setNoteFinale(finalGrade);
        Evaluation savedEvaluation = evaluationRepository.save(evaluation);
        logger.info("Evaluation saved successfully with ID: {}, Final grade: {}", savedEvaluation.getId(), finalGrade);
        return savedEvaluation;
    }

    /**
     * Updates an existing evaluation.
     *
     * @param id the evaluation ID
     * @param evaluationDetails the updated evaluation details
     * @return the updated evaluation
     * @throws ResourceNotFoundException if evaluation not found
     */
    @Transactional
    public Evaluation updateEvaluation(UUID id, Evaluation evaluationDetails) {
        logger.debug("Updating evaluation with ID: {}", id);
        Evaluation evaluation = getEvaluationById(id);
        
        evaluation.setNoteTp(evaluationDetails.getNoteTp());
        evaluation.setNoteDs(evaluationDetails.getNoteDs());
        evaluation.setNoteProjet(evaluationDetails.getNoteProjet());
        evaluation.setParticipation(evaluationDetails.getParticipation());
        evaluation.setRemarques(evaluationDetails.getRemarques());
        
        // Recalculate final grade
        BigDecimal noteTp = evaluation.getNoteTp() != null ? evaluation.getNoteTp() : BigDecimal.ZERO;
        BigDecimal noteDs = evaluation.getNoteDs() != null ? evaluation.getNoteDs() : BigDecimal.ZERO;
        BigDecimal noteProjet = evaluation.getNoteProjet() != null ? evaluation.getNoteProjet() : BigDecimal.ZERO;
        BigDecimal participation = evaluation.getParticipation() != null ? evaluation.getParticipation() : BigDecimal.ZERO;

        BigDecimal finalGrade = noteTp.multiply(new BigDecimal("0.2"))
                .add(noteDs.multiply(new BigDecimal("0.4")))
                .add(noteProjet.multiply(new BigDecimal("0.3")))
                .add(participation.multiply(new BigDecimal("0.1")));
        
        evaluation.setNoteFinale(finalGrade);
        Evaluation updatedEvaluation = evaluationRepository.save(evaluation);
        logger.info("Evaluation updated successfully with ID: {}", updatedEvaluation.getId());
        return updatedEvaluation;
    }

    /**
     * Deletes an evaluation by ID.
     *
     * @param id the evaluation ID
     * @throws ResourceNotFoundException if evaluation not found
     */
    @Transactional
    public void deleteEvaluation(UUID id) {
        logger.debug("Deleting evaluation with ID: {}", id);
        if (!evaluationRepository.existsById(id)) {
            logger.warn("Attempted to delete non-existent evaluation with ID: {}", id);
            throw new ResourceNotFoundException("Evaluation", "id", id);
        }
        evaluationRepository.deleteById(id);
        logger.info("Evaluation deleted successfully with ID: {}", id);
    }
}
