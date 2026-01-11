package com.example.javaproject.service;

import com.example.javaproject.model.Affectation;
import com.example.javaproject.repository.AffectationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;

@Service
public class AffectationService {
    @Autowired
    private AffectationRepository affectationRepository;

    public List<Affectation> getAllAffectations() {
        return affectationRepository.findAll();
    }

    public Affectation createAffectation(Affectation affectation) {
        return affectationRepository.save(affectation);
    }

    public List<Affectation> getAffectationsByModule(UUID moduleId) {
        return affectationRepository.findByModuleId(moduleId);
    }

    public List<Affectation> getAffectationsByTeacher(UUID teacherId) {
        return affectationRepository.findByEnseignantId(teacherId);
    }
}
