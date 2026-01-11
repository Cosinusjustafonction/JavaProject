package com.example.javaproject.dto;

import java.util.List;
import java.util.Map;

/**
 * DTO for dashboard statistics.
 */
public class DashboardStats {
    private Long totalStudents;
    private Long totalTeachers;
    private Long totalModules;
    private Long totalFilieres;
    private Long totalSchedules;
    private Long totalEvaluations;
    private Long totalAssignments;
    private Long totalSubmissions;
    private Long gradedSubmissions;
    private Long pendingSubmissions;
    private Double averageGrade;
    private List<FiliereStats> filiereStats;
    private List<ModulePerformance> modulePerformance;
    private Map<String, Long> studentsByStatus;
    private Map<String, Long> modulesByStatus;
    private Map<String, Long> submissionsByStatus;
    
    public DashboardStats() {}
    
    // Getters and Setters
    public Long getTotalStudents() {
        return totalStudents;
    }
    
    public void setTotalStudents(Long totalStudents) {
        this.totalStudents = totalStudents;
    }
    
    public Long getTotalTeachers() {
        return totalTeachers;
    }
    
    public void setTotalTeachers(Long totalTeachers) {
        this.totalTeachers = totalTeachers;
    }
    
    public Long getTotalModules() {
        return totalModules;
    }
    
    public void setTotalModules(Long totalModules) {
        this.totalModules = totalModules;
    }
    
    public Long getTotalFilieres() {
        return totalFilieres;
    }
    
    public void setTotalFilieres(Long totalFilieres) {
        this.totalFilieres = totalFilieres;
    }
    
    public Long getTotalSchedules() {
        return totalSchedules;
    }
    
    public void setTotalSchedules(Long totalSchedules) {
        this.totalSchedules = totalSchedules;
    }
    
    public Long getTotalEvaluations() {
        return totalEvaluations;
    }
    
    public void setTotalEvaluations(Long totalEvaluations) {
        this.totalEvaluations = totalEvaluations;
    }
    
    public List<FiliereStats> getFiliereStats() {
        return filiereStats;
    }
    
    public void setFiliereStats(List<FiliereStats> filiereStats) {
        this.filiereStats = filiereStats;
    }
    
    public Map<String, Long> getStudentsByStatus() {
        return studentsByStatus;
    }
    
    public void setStudentsByStatus(Map<String, Long> studentsByStatus) {
        this.studentsByStatus = studentsByStatus;
    }
    
    public Map<String, Long> getModulesByStatus() {
        return modulesByStatus;
    }
    
    public void setModulesByStatus(Map<String, Long> modulesByStatus) {
        this.modulesByStatus = modulesByStatus;
    }
    
    public Long getTotalAssignments() {
        return totalAssignments;
    }
    
    public void setTotalAssignments(Long totalAssignments) {
        this.totalAssignments = totalAssignments;
    }
    
    public Long getTotalSubmissions() {
        return totalSubmissions;
    }
    
    public void setTotalSubmissions(Long totalSubmissions) {
        this.totalSubmissions = totalSubmissions;
    }
    
    public Long getGradedSubmissions() {
        return gradedSubmissions;
    }
    
    public void setGradedSubmissions(Long gradedSubmissions) {
        this.gradedSubmissions = gradedSubmissions;
    }
    
    public Long getPendingSubmissions() {
        return pendingSubmissions;
    }
    
    public void setPendingSubmissions(Long pendingSubmissions) {
        this.pendingSubmissions = pendingSubmissions;
    }
    
    public Double getAverageGrade() {
        return averageGrade;
    }
    
    public void setAverageGrade(Double averageGrade) {
        this.averageGrade = averageGrade;
    }
    
    public List<ModulePerformance> getModulePerformance() {
        return modulePerformance;
    }
    
    public void setModulePerformance(List<ModulePerformance> modulePerformance) {
        this.modulePerformance = modulePerformance;
    }
    
    public Map<String, Long> getSubmissionsByStatus() {
        return submissionsByStatus;
    }
    
    public void setSubmissionsByStatus(Map<String, Long> submissionsByStatus) {
        this.submissionsByStatus = submissionsByStatus;
    }
    
    /**
     * Inner class for filière statistics.
     */
    public static class FiliereStats {
        private String filiereId;
        private String filiereNom;
        private Long studentCount;
        private Long moduleCount;
        private Long teacherCount;
        
        public FiliereStats() {}
        
        public FiliereStats(String filiereId, String filiereNom, Long studentCount, Long moduleCount, Long teacherCount) {
            this.filiereId = filiereId;
            this.filiereNom = filiereNom;
            this.studentCount = studentCount;
            this.moduleCount = moduleCount;
            this.teacherCount = teacherCount;
        }
        
        // Getters and Setters
        public String getFiliereId() {
            return filiereId;
        }
        
        public void setFiliereId(String filiereId) {
            this.filiereId = filiereId;
        }
        
        public String getFiliereNom() {
            return filiereNom;
        }
        
        public void setFiliereNom(String filiereNom) {
            this.filiereNom = filiereNom;
        }
        
        public Long getStudentCount() {
            return studentCount;
        }
        
        public void setStudentCount(Long studentCount) {
            this.studentCount = studentCount;
        }
        
        public Long getModuleCount() {
            return moduleCount;
        }
        
        public void setModuleCount(Long moduleCount) {
            this.moduleCount = moduleCount;
        }
        
        public Long getTeacherCount() {
            return teacherCount;
        }
        
        public void setTeacherCount(Long teacherCount) {
            this.teacherCount = teacherCount;
        }
    }
    
    /**
     * Inner class for module performance statistics.
     */
    public static class ModulePerformance {
        private String moduleId;
        private String moduleNom;
        private Long totalAssignments;
        private Long totalSubmissions;
        private Long gradedSubmissions;
        private Long pendingSubmissions;
        private Double averageGrade;
        private Double completionRate;
        
        public ModulePerformance() {}
        
        public ModulePerformance(String moduleId, String moduleNom, Long totalAssignments, 
                                 Long totalSubmissions, Long gradedSubmissions, Long pendingSubmissions,
                                 Double averageGrade, Double completionRate) {
            this.moduleId = moduleId;
            this.moduleNom = moduleNom;
            this.totalAssignments = totalAssignments;
            this.totalSubmissions = totalSubmissions;
            this.gradedSubmissions = gradedSubmissions;
            this.pendingSubmissions = pendingSubmissions;
            this.averageGrade = averageGrade;
            this.completionRate = completionRate;
        }
        
        public String getModuleId() { return moduleId; }
        public void setModuleId(String moduleId) { this.moduleId = moduleId; }
        public String getModuleNom() { return moduleNom; }
        public void setModuleNom(String moduleNom) { this.moduleNom = moduleNom; }
        public Long getTotalAssignments() { return totalAssignments; }
        public void setTotalAssignments(Long totalAssignments) { this.totalAssignments = totalAssignments; }
        public Long getTotalSubmissions() { return totalSubmissions; }
        public void setTotalSubmissions(Long totalSubmissions) { this.totalSubmissions = totalSubmissions; }
        public Long getGradedSubmissions() { return gradedSubmissions; }
        public void setGradedSubmissions(Long gradedSubmissions) { this.gradedSubmissions = gradedSubmissions; }
        public Long getPendingSubmissions() { return pendingSubmissions; }
        public void setPendingSubmissions(Long pendingSubmissions) { this.pendingSubmissions = pendingSubmissions; }
        public Double getAverageGrade() { return averageGrade; }
        public void setAverageGrade(Double averageGrade) { this.averageGrade = averageGrade; }
        public Double getCompletionRate() { return completionRate; }
        public void setCompletionRate(Double completionRate) { this.completionRate = completionRate; }
    }
}
