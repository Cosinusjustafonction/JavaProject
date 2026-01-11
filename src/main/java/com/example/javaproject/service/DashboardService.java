package com.example.javaproject.service;

import com.example.javaproject.dto.DashboardStats;
import com.example.javaproject.model.Affectation;
import com.example.javaproject.model.Assignment;
import com.example.javaproject.model.AssignmentSubmission;
import com.example.javaproject.model.Filiere;
import com.example.javaproject.model.Module;
import com.example.javaproject.model.Student;
import com.example.javaproject.model.SubmissionStatus;
import com.example.javaproject.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for dashboard statistics operations.
 */
@Service
public class DashboardService {
    
    private static final Logger logger = LoggerFactory.getLogger(DashboardService.class);
    
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final ModuleRepository moduleRepository;
    private final FiliereRepository filiereRepository;
    private final ScheduleRepository scheduleRepository;
    private final EvaluationRepository evaluationRepository;
    private final AffectationRepository affectationRepository;
    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;

    public DashboardService(StudentRepository studentRepository,
                           TeacherRepository teacherRepository,
                           ModuleRepository moduleRepository,
                           FiliereRepository filiereRepository,
                           ScheduleRepository scheduleRepository,
                           EvaluationRepository evaluationRepository,
                           AffectationRepository affectationRepository,
                           AssignmentRepository assignmentRepository,
                           AssignmentSubmissionRepository submissionRepository) {
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.moduleRepository = moduleRepository;
        this.filiereRepository = filiereRepository;
        this.scheduleRepository = scheduleRepository;
        this.evaluationRepository = evaluationRepository;
        this.affectationRepository = affectationRepository;
        this.assignmentRepository = assignmentRepository;
        this.submissionRepository = submissionRepository;
    }

    /**
     * Retrieves comprehensive dashboard statistics.
     *
     * @return dashboard statistics
     */
    @Transactional(readOnly = true)
    public DashboardStats getDashboardStats() {
        logger.debug("Retrieving dashboard statistics");
        
        DashboardStats stats = new DashboardStats();
        
        // Basic counts
        stats.setTotalStudents(studentRepository.count());
        stats.setTotalTeachers(teacherRepository.count());
        stats.setTotalModules(moduleRepository.count());
        stats.setTotalFilieres(filiereRepository.count());
        stats.setTotalSchedules(scheduleRepository.count());
        stats.setTotalEvaluations(evaluationRepository.count());
        
        // Assignment statistics
        List<Assignment> allAssignments = assignmentRepository.findAll();
        List<AssignmentSubmission> allSubmissions = submissionRepository.findAll();
        List<Module> allModules = moduleRepository.findAll();
        
        stats.setTotalAssignments((long) allAssignments.size());
        stats.setTotalSubmissions((long) allSubmissions.size());
        
        long gradedCount = allSubmissions.stream()
                .filter(s -> s.getStatus() == SubmissionStatus.GRADED)
                .count();
        stats.setGradedSubmissions(gradedCount);
        
        long pendingCount = allSubmissions.stream()
                .filter(s -> s.getStatus() == SubmissionStatus.SUBMITTED)
                .count();
        stats.setPendingSubmissions(pendingCount);
        
        // Average grade
        double avgGrade = allSubmissions.stream()
                .filter(s -> s.getGrade() != null)
                .mapToDouble(s -> s.getGrade().doubleValue())
                .average()
                .orElse(0.0);
        stats.setAverageGrade(Math.round(avgGrade * 100.0) / 100.0);
        
        // Submissions by status
        Map<String, Long> submissionsByStatus = allSubmissions.stream()
                .collect(Collectors.groupingBy(
                        s -> s.getStatus() != null ? s.getStatus().name() : "UNKNOWN",
                        Collectors.counting()
                ));
        stats.setSubmissionsByStatus(submissionsByStatus);
        
        // Students by status
        Map<String, Long> studentsByStatus = studentRepository.findAll().stream()
                .collect(Collectors.groupingBy(
                        student -> student.getStatut() != null ? student.getStatut().name() : "UNKNOWN",
                        Collectors.counting()
                ));
        stats.setStudentsByStatus(studentsByStatus);
        
        // Modules by status
        Map<String, Long> modulesByStatus = allModules.stream()
                .collect(Collectors.groupingBy(
                        module -> module.getStatut() != null ? module.getStatut().name() : "UNKNOWN",
                        Collectors.counting()
                ));
        stats.setModulesByStatus(modulesByStatus);
        
        // Module performance statistics
        List<DashboardStats.ModulePerformance> modulePerformanceList = new ArrayList<>();
        for (Module module : allModules) {
            List<Assignment> moduleAssignments = allAssignments.stream()
                    .filter(a -> a.getModule() != null && a.getModule().getId().equals(module.getId()))
                    .collect(Collectors.toList());
            
            if (moduleAssignments.isEmpty()) continue;
            
            Set<UUID> assignmentIds = moduleAssignments.stream()
                    .map(Assignment::getId)
                    .collect(Collectors.toSet());
            
            List<AssignmentSubmission> moduleSubmissions = allSubmissions.stream()
                    .filter(s -> s.getAssignment() != null && assignmentIds.contains(s.getAssignment().getId()))
                    .collect(Collectors.toList());
            
            long modGraded = moduleSubmissions.stream()
                    .filter(s -> s.getStatus() == SubmissionStatus.GRADED)
                    .count();
            
            long modPending = moduleSubmissions.stream()
                    .filter(s -> s.getStatus() == SubmissionStatus.SUBMITTED)
                    .count();
            
            double modAvgGrade = moduleSubmissions.stream()
                    .filter(s -> s.getGrade() != null)
                    .mapToDouble(s -> s.getGrade().doubleValue())
                    .average()
                    .orElse(0.0);
            
            // Calculate completion rate (graded / total submissions * 100)
            double completionRate = moduleSubmissions.isEmpty() ? 0.0 
                    : (modGraded * 100.0 / moduleSubmissions.size());
            
            modulePerformanceList.add(new DashboardStats.ModulePerformance(
                    module.getId().toString(),
                    module.getNom(),
                    (long) moduleAssignments.size(),
                    (long) moduleSubmissions.size(),
                    modGraded,
                    modPending,
                    Math.round(modAvgGrade * 100.0) / 100.0,
                    Math.round(completionRate * 100.0) / 100.0
            ));
        }
        stats.setModulePerformance(modulePerformanceList);
        
        // Statistics per filière
        List<Filiere> filieres = filiereRepository.findAll();
        List<DashboardStats.FiliereStats> filiereStatsList = new ArrayList<>();
        
        List<Student> allStudents = studentRepository.findAll();
        List<Affectation> allAffectations = affectationRepository.findAll();
        
        for (Filiere filiere : filieres) {
            UUID filiereId = filiere.getId();
            
            // Count students in this filière
            long studentCount = allStudents.stream()
                    .filter(s -> s.getFiliere() != null && s.getFiliere().getId().equals(filiereId))
                    .count();
            
            // Count modules in this filière
            long moduleCount = allModules.stream()
                    .filter(m -> m.getFiliere() != null && m.getFiliere().getId().equals(filiereId))
                    .count();
            
            // Count unique teachers teaching modules in this filière
            Set<UUID> teacherIds = allAffectations.stream()
                    .filter(a -> a.getModule() != null && 
                               a.getModule().getFiliere() != null && 
                               a.getModule().getFiliere().getId().equals(filiereId))
                    .filter(a -> a.getEnseignant() != null)
                    .map(a -> a.getEnseignant().getId())
                    .collect(Collectors.toSet());
            
            long teacherCount = teacherIds.size();
            
            DashboardStats.FiliereStats filiereStats = new DashboardStats.FiliereStats(
                    filiereId.toString(),
                    filiere.getNom(),
                    studentCount,
                    moduleCount,
                    teacherCount
            );
            filiereStatsList.add(filiereStats);
        }
        
        stats.setFiliereStats(filiereStatsList);
        
        logger.info("Dashboard statistics retrieved successfully");
        return stats;
    }
}
