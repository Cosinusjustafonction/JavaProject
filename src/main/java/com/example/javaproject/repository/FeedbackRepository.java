package com.example.javaproject.repository;

import com.example.javaproject.model.Feedback;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
import java.util.List;

public interface FeedbackRepository extends JpaRepository<Feedback, UUID> {
    List<Feedback> findByEtudiantId(UUID etudiantId);
}
