package com.example.javaproject.controller;

import com.example.javaproject.model.Module;
import com.example.javaproject.model.Student;
import com.example.javaproject.model.Teacher;
import com.example.javaproject.service.ModuleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/modules")
public class ModuleController {

    @Autowired
    private ModuleService moduleService;

    @GetMapping
    public List<Module> getAllModules() {
        return moduleService.getAllModules();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Module> getModuleById(@PathVariable UUID id) {
        return ResponseEntity.ok(moduleService.getModuleById(id));
    }

    @GetMapping("/{id}/students")
    public List<Student> getEnrolledStudents(@PathVariable UUID id) {
        return moduleService.getEnrolledStudents(id);
    }

    @GetMapping("/{id}/teachers")
    public List<Teacher> getAssignedTeachers(@PathVariable UUID id) {
        return moduleService.getAssignedTeachers(id);
    }

    @PostMapping
    public Module createModule(@RequestBody Module module) {
        return moduleService.createModule(module);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Module> updateModule(@PathVariable UUID id, @RequestBody Module moduleDetails) {
        return ResponseEntity.ok(moduleService.updateModule(id, moduleDetails));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteModule(@PathVariable UUID id) {
        moduleService.deleteModule(id);
        return ResponseEntity.ok().build();
    }
}
