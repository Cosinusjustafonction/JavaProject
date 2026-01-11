package com.example.javaproject.service;

import com.example.javaproject.model.Module;
import com.example.javaproject.model.Student;
import com.example.javaproject.model.Teacher;
import com.example.javaproject.model.Affectation;
import com.example.javaproject.repository.ModuleRepository;
import com.example.javaproject.repository.StudentRepository;
import com.example.javaproject.repository.AffectationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ModuleService {
    @Autowired
    private ModuleRepository moduleRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private AffectationRepository affectationRepository;

    public List<Module> getAllModules() {
        return moduleRepository.findAll();
    }

    public Module getModuleById(UUID id) {
        return moduleRepository.findById(id).orElseThrow(() -> new RuntimeException("Module not found"));
    }

    public List<Student> getEnrolledStudents(UUID moduleId) {
        List<Affectation> affectations = affectationRepository.findByModuleId(moduleId);
        return affectations.stream()
                .flatMap(a -> studentRepository.findByGroupe(a.getGroupeId()).stream())
                .distinct()
                .collect(Collectors.toList());
    }

    public List<Teacher> getAssignedTeachers(UUID moduleId) {
        List<Affectation> affectations = affectationRepository.findByModuleId(moduleId);
        return affectations.stream()
                .map(Affectation::getEnseignant)
                .distinct()
                .collect(Collectors.toList());
    }

    public Module createModule(Module module) {
        return moduleRepository.save(module);
    }

    public Module updateModule(UUID id, Module moduleDetails) {
        Module module = getModuleById(id);
        module.setNom(moduleDetails.getNom());
        module.setFiliere(moduleDetails.getFiliere());
        module.setSemestre(moduleDetails.getSemestre());
        module.setVolumeHoraire(moduleDetails.getVolumeHoraire());
        module.setCompetencesRequises(moduleDetails.getCompetencesRequises());
        module.setEnseignantResponsable(moduleDetails.getEnseignantResponsable());
        module.setStatut(moduleDetails.getStatut());
        return moduleRepository.save(module);
    }

    public void deleteModule(UUID id) {
        moduleRepository.deleteById(id);
    }
}
