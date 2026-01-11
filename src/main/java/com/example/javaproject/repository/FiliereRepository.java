package com.example.javaproject.repository;

import com.example.javaproject.model.Filiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

/**
 * Repository for Filiere entity operations.
 */
@Repository
public interface FiliereRepository extends JpaRepository<Filiere, UUID> {
    
    Optional<Filiere> findByNom(String nom);
    
    boolean existsByNom(String nom);
}
