package com.example.javaproject.dto;

import com.example.javaproject.model.CourseResource;
import com.example.javaproject.model.Filiere;
import com.example.javaproject.model.Module;
import com.example.javaproject.model.Schedule;
import com.example.javaproject.model.Teacher;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

/**
 * DTO for teacher portal data.
 */
public class TeacherPortalDTO {
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "modulesResponsable"})
    private Teacher teacher;
    private List<TeachingModule> teachingModules;
    private List<Schedule> schedules;
    private Long totalStudents;
    private Long totalResources;
    
    public TeacherPortalDTO() {}
    
    // Getters and Setters
    public Teacher getTeacher() { return teacher; }
    public void setTeacher(Teacher teacher) { this.teacher = teacher; }
    
    public List<TeachingModule> getTeachingModules() { return teachingModules; }
    public void setTeachingModules(List<TeachingModule> teachingModules) { this.teachingModules = teachingModules; }
    
    public List<Schedule> getSchedules() { return schedules; }
    public void setSchedules(List<Schedule> schedules) { this.schedules = schedules; }
    
    public Long getTotalStudents() { return totalStudents; }
    public void setTotalStudents(Long totalStudents) { this.totalStudents = totalStudents; }
    
    public Long getTotalResources() { return totalResources; }
    public void setTotalResources(Long totalResources) { this.totalResources = totalResources; }
    
    /**
     * Inner class for teaching module with resources and students.
     */
    public static class TeachingModule {
        @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "filiere", "enseignantResponsable"})
        private Module module;
        
        @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "students", "modules"})
        private Filiere filiere;
        private List<CourseResource> resources;
        private Long studentCount;
        private List<String> groups;
        
        public TeachingModule() {}
        
        public Module getModule() { return module; }
        public void setModule(Module module) { this.module = module; }
        
        public Filiere getFiliere() { return filiere; }
        public void setFiliere(Filiere filiere) { this.filiere = filiere; }
        
        public List<CourseResource> getResources() { return resources; }
        public void setResources(List<CourseResource> resources) { this.resources = resources; }
        
        public Long getStudentCount() { return studentCount; }
        public void setStudentCount(Long studentCount) { this.studentCount = studentCount; }
        
        public List<String> getGroups() { return groups; }
        public void setGroups(List<String> groups) { this.groups = groups; }
    }
}
