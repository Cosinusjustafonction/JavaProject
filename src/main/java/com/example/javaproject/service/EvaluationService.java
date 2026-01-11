package com.example.javaproject.service;

import com.example.javaproject.model.Evaluation;
import com.example.javaproject.repository.EvaluationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class EvaluationService {
    @Autowired
    private EvaluationRepository evaluationRepository;

    public List<Evaluation> getAllEvaluations() {
        return evaluationRepository.findAll();
    }

    public List<Evaluation> getEvaluationsByStudentId(UUID studentId) {
        return evaluationRepository.findByEtudiantId(studentId);
    }

    public Evaluation saveEvaluation(Evaluation evaluation) {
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
        return evaluationRepository.save(evaluation);
    }
}
