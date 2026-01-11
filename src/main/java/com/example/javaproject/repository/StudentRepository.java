package com.example.javaproject.repository;

import com.example.javaproject.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
import java.util.Optional;
import java.util.List;

public interface StudentRepository extends JpaRepository<Student, UUID> {
    Optional<Student> findByEmail(String email);
    List<Student> findByGroupe(String groupe);
}
