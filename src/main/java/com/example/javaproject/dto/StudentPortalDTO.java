package com.example.javaproject.dto;

import com.example.javaproject.model.CourseResource;
import com.example.javaproject.model.Evaluation;
import com.example.javaproject.model.Filiere;
import com.example.javaproject.model.Module;
import com.example.javaproject.model.Schedule;
import com.example.javaproject.model.Student;
import com.example.javaproject.model.Teacher;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

/**
 * DTO for student portal data.
 */
public class StudentPortalDTO {
    private Student student;
    
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "students", "modules"})
    private Filiere filiere;
    private List<ModuleWithResources> modules;
    private List<Schedule> schedules;
    private List<Evaluation> evaluations;
    
    public StudentPortalDTO() {}
    
    // Getters and Setters
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    
    public Filiere getFiliere() { return filiere; }
    public void setFiliere(Filiere filiere) { this.filiere = filiere; }
    
    public List<ModuleWithResources> getModules() { return modules; }
    public void setModules(List<ModuleWithResources> modules) { this.modules = modules; }
    
    public List<Schedule> getSchedules() { return schedules; }
    public void setSchedules(List<Schedule> schedules) { this.schedules = schedules; }
    
    public List<Evaluation> getEvaluations() { return evaluations; }
    public void setEvaluations(List<Evaluation> evaluations) { this.evaluations = evaluations; }
    
    /**
     * Inner class for module with its resources.
     */
    public static class ModuleWithResources {
        private Module module;
        private List<CourseResource> resources;
        private Teacher teacher;
        
        public ModuleWithResources() {}
        
        public ModuleWithResources(Module module, List<CourseResource> resources, Teacher teacher) {
            this.module = module;
            this.resources = resources;
            this.teacher = teacher;
        }
        
        public Module getModule() { return module; }
        public void setModule(Module module) { this.module = module; }
        
        public List<CourseResource> getResources() { return resources; }
        public void setResources(List<CourseResource> resources) { this.resources = resources; }
        
        public Teacher getTeacher() { return teacher; }
        public void setTeacher(Teacher teacher) { this.teacher = teacher; }
    }
}
