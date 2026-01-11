package com.example.javaproject.controller;

import com.example.javaproject.model.Affectation;
import com.example.javaproject.service.AffectationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/assignments")
public class AffectationController {

    @Autowired
    private AffectationService affectationService;

    @GetMapping
    public List<Affectation> getAllAssignments() {
        return affectationService.getAllAffectations();
    }

    @PostMapping
    public Affectation createAssignment(@RequestBody Affectation affectation) {
        return affectationService.createAffectation(affectation);
    }

    @GetMapping("/module/{moduleId}")
    public List<Affectation> getAssignmentsByModule(@PathVariable UUID moduleId) {
        return affectationService.getAffectationsByModule(moduleId);
    }

    @GetMapping("/teacher/{teacherId}")
    public List<Affectation> getAssignmentsByTeacher(@PathVariable UUID teacherId) {
        return affectationService.getAffectationsByTeacher(teacherId);
    }
}
