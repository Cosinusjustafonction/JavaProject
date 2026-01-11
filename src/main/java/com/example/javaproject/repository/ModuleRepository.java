package com.example.javaproject.repository;

import com.example.javaproject.model.Module;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface ModuleRepository extends JpaRepository<Module, UUID> {
}
