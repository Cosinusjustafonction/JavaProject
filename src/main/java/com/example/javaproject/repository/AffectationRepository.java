package com.example.javaproject.repository;

import com.example.javaproject.model.Affectation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
import java.util.List;

public interface AffectationRepository extends JpaRepository<Affectation, UUID> {
    List<Affectation> findByModuleId(UUID moduleId);
    List<Affectation> findByEnseignantId(UUID teacherId);
    List<Affectation> findByGroupeId(String groupeId);
}
