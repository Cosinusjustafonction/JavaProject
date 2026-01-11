package com.example.javaproject.repository;

import com.example.javaproject.model.Evaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
import java.util.List;

public interface EvaluationRepository extends JpaRepository<Evaluation, UUID> {
    List<Evaluation> findByEtudiantId(UUID etudiantId);
}
