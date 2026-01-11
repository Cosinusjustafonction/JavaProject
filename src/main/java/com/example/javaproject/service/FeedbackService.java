package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Feedback;
import com.example.javaproject.repository.FeedbackRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service for feedback management operations.
 */
@Service
public class FeedbackService {
    
    private static final Logger logger = LoggerFactory.getLogger(FeedbackService.class);
    
    private final FeedbackRepository feedbackRepository;

    public FeedbackService(FeedbackRepository feedbackRepository) {
        this.feedbackRepository = feedbackRepository;
    }

    /**
     * Retrieves all feedbacks.
     *
     * @return list of all feedbacks
     */
    @Transactional(readOnly = true)
    public List<Feedback> getAllFeedbacks() {
        logger.debug("Retrieving all feedbacks");
        List<Feedback> feedbacks = feedbackRepository.findAll();
        logger.info("Retrieved {} feedbacks", feedbacks.size());
        return feedbacks;
    }

    /**
     * Retrieves feedbacks by student ID.
     *
     * @param studentId the student ID
     * @return list of feedbacks for the student
     */
    @Transactional(readOnly = true)
    public List<Feedback> getFeedbacksByStudent(UUID studentId) {
        logger.debug("Retrieving feedbacks for student: {}", studentId);
        List<Feedback> feedbacks = feedbackRepository.findByEtudiantId(studentId);
        logger.info("Retrieved {} feedbacks for student: {}", feedbacks.size(), studentId);
        return feedbacks;
    }

    /**
     * Retrieves a feedback by ID.
     *
     * @param id the feedback ID
     * @return the feedback
     * @throws ResourceNotFoundException if feedback not found
     */
    @Transactional(readOnly = true)
    public Feedback getFeedbackById(UUID id) {
        logger.debug("Retrieving feedback with ID: {}", id);
        return feedbackRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Feedback not found with ID: {}", id);
                    return new ResourceNotFoundException("Feedback", "id", id);
                });
    }

    /**
     * Saves a feedback.
     *
     * @param feedback the feedback to save
     * @return the saved feedback
     */
    @Transactional
    public Feedback saveFeedback(Feedback feedback) {
        logger.debug("Saving feedback for student: {}", feedback.getEtudiant());
        Feedback savedFeedback = feedbackRepository.save(feedback);
        logger.info("Feedback saved successfully with ID: {}", savedFeedback.getId());
        return savedFeedback;
    }

    /**
     * Updates an existing feedback.
     *
     * @param id the feedback ID
     * @param feedbackDetails the updated feedback details
     * @return the updated feedback
     * @throws ResourceNotFoundException if feedback not found
     */
    @Transactional
    public Feedback updateFeedback(UUID id, Feedback feedbackDetails) {
        logger.debug("Updating feedback with ID: {}", id);
        Feedback feedback = getFeedbackById(id);
        
        feedback.setFeedbackText(feedbackDetails.getFeedbackText());
        feedback.setEtudiant(feedbackDetails.getEtudiant());
        
        Feedback updatedFeedback = feedbackRepository.save(feedback);
        logger.info("Feedback updated successfully with ID: {}", updatedFeedback.getId());
        return updatedFeedback;
    }

    /**
     * Deletes a feedback by ID.
     *
     * @param id the feedback ID
     * @throws ResourceNotFoundException if feedback not found
     */
    @Transactional
    public void deleteFeedback(UUID id) {
        logger.debug("Deleting feedback with ID: {}", id);
        if (!feedbackRepository.existsById(id)) {
            logger.warn("Attempted to delete non-existent feedback with ID: {}", id);
            throw new ResourceNotFoundException("Feedback", "id", id);
        }
        feedbackRepository.deleteById(id);
        logger.info("Feedback deleted successfully with ID: {}", id);
    }
}
