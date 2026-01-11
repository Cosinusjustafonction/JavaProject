package com.example.javaproject.service;

import com.example.javaproject.dto.StudentPortalDTO;
import com.example.javaproject.dto.TeacherPortalDTO;
import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Affectation;
import com.example.javaproject.model.CourseResource;
import com.example.javaproject.model.Evaluation;
import com.example.javaproject.model.Filiere;
import com.example.javaproject.model.Module;
import com.example.javaproject.model.Schedule;
import com.example.javaproject.model.Student;
import com.example.javaproject.model.Teacher;
import com.example.javaproject.repository.*;
import org.hibernate.Hibernate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Service for student and teacher portal operations.
 */
@Service
public class PortalService {
    
    private static final Logger logger = LoggerFactory.getLogger(PortalService.class);
    
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final ModuleRepository moduleRepository;
    private final ScheduleRepository scheduleRepository;
    private final EvaluationRepository evaluationRepository;
    private final AffectationRepository affectationRepository;
    private final CourseResourceRepository courseResourceRepository;

    public PortalService(StudentRepository studentRepository,
                        TeacherRepository teacherRepository,
                        ModuleRepository moduleRepository,
                        ScheduleRepository scheduleRepository,
                        EvaluationRepository evaluationRepository,
                        AffectationRepository affectationRepository,
                        CourseResourceRepository courseResourceRepository) {
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.moduleRepository = moduleRepository;
        this.scheduleRepository = scheduleRepository;
        this.evaluationRepository = evaluationRepository;
        this.affectationRepository = affectationRepository;
        this.courseResourceRepository = courseResourceRepository;
    }

    /**
     * Gets student portal data including courses by level and filière.
     */
    @Transactional(readOnly = true)
    public StudentPortalDTO getStudentPortalData(UUID studentId) {
        logger.debug("Retrieving student portal data for: {}", studentId);
        
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));
        
        StudentPortalDTO dto = new StudentPortalDTO();
        dto.setStudent(student);
        // Force initialization of lazy-loaded filière to avoid serialization issues
        Filiere filiere = student.getFiliere();
        if (filiere != null) {
            // Access a property to force initialization
            filiere.getNom();
        }
        dto.setFiliere(filiere);
        
        // Get modules for the student's filière AND year level
        List<Module> modules = new ArrayList<>();
        if (student.getFiliere() != null) {
            Integer studentNiveau = student.getNiveau() != null ? student.getNiveau() : 1;
            logger.debug("Filtering modules for student filière: {}, niveau: {}", student.getFiliere().getNom(), studentNiveau);
            modules = moduleRepository.findAll().stream()
                    .filter(m -> m.getFiliere() != null && 
                               m.getFiliere().getId().equals(student.getFiliere().getId()) &&
                               m.getNiveau() != null && m.getNiveau().equals(studentNiveau))
                    .collect(Collectors.toList());
            logger.debug("Found {} modules for student", modules.size());
        } else {
            logger.warn("Student {} has no filière assigned", studentId);
        }
        
        // Get modules with resources
        List<StudentPortalDTO.ModuleWithResources> modulesWithResources = new ArrayList<>();
        for (Module module : modules) {
            List<CourseResource> resources = courseResourceRepository.findByModuleIdAndIsVisibleTrue(module.getId());
            Teacher teacher = module.getEnseignantResponsable();
            modulesWithResources.add(new StudentPortalDTO.ModuleWithResources(module, resources, teacher));
        }
        dto.setModules(modulesWithResources);
        
        // Get student's schedules
        String groupe = student.getGroupe();
        if (groupe != null) {
            logger.debug("Filtering schedules for student group: {}", groupe);
            List<Schedule> schedules = scheduleRepository.findAll().stream()
                    .filter(s -> groupe.equals(s.getGroupeId()))
                    .collect(Collectors.toList());
            logger.debug("Found {} schedules for student group {}", schedules.size(), groupe);
            dto.setSchedules(schedules);
        } else {
            logger.warn("Student {} has no group assigned", studentId);
            dto.setSchedules(new ArrayList<>());
        }
        
        // Get student's evaluations
        List<Evaluation> evaluations = evaluationRepository.findByEtudiantId(studentId);
        // Force initialization of lazy-loaded entities in evaluations
        for (Evaluation evaluation : evaluations) {
            if (evaluation.getModule() != null) {
                Hibernate.initialize(evaluation.getModule());
            }
            if (evaluation.getEtudiant() != null) {
                Hibernate.initialize(evaluation.getEtudiant());
            }
        }
        dto.setEvaluations(evaluations);
        
        logger.info("Student portal data retrieved for: {}", studentId);
        return dto;
    }

    /**
     * Gets teacher portal data including teaching modules and resources.
     */
    @Transactional(readOnly = true)
    public TeacherPortalDTO getTeacherPortalData(UUID teacherId) {
        logger.debug("Retrieving teacher portal data for: {}", teacherId);
        
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", teacherId));
        
        TeacherPortalDTO dto = new TeacherPortalDTO();
        dto.setTeacher(teacher);
        
        // Get all affectations for this teacher
        List<Affectation> affectations = affectationRepository.findByEnseignantId(teacherId);
        
        // Force initialization of lazy-loaded entities in affectations
        for (Affectation affectation : affectations) {
            if (affectation.getEnseignant() != null) {
                Hibernate.initialize(affectation.getEnseignant()); // Force initialization
                affectation.getEnseignant().getNom(); // Access property
            }
            if (affectation.getModule() != null) {
                Hibernate.initialize(affectation.getModule()); // Force initialization
                affectation.getModule().getNom(); // Access property
                if (affectation.getModule().getFiliere() != null) {
                    Hibernate.initialize(affectation.getModule().getFiliere()); // Force initialization
                    affectation.getModule().getFiliere().getNom(); // Access property
                }
            }
        }
        
        // Get unique modules
        Set<UUID> moduleIds = affectations.stream()
                .filter(a -> a.getModule() != null)
                .map(a -> a.getModule().getId())
                .collect(Collectors.toSet());
        
        // Also include modules where teacher is responsible
        List<Module> responsibleModules = moduleRepository.findAll().stream()
                .filter(m -> {
                    if (m.getEnseignantResponsable() != null) {
                        Hibernate.initialize(m.getEnseignantResponsable()); // Force initialization
                        m.getEnseignantResponsable().getNom(); // Access property
                        if (m.getFiliere() != null) {
                            Hibernate.initialize(m.getFiliere()); // Force initialization
                            m.getFiliere().getNom(); // Access property
                        }
                        return m.getEnseignantResponsable().getId().equals(teacherId);
                    }
                    return false;
                })
                .collect(Collectors.toList());
        
        responsibleModules.forEach(m -> moduleIds.add(m.getId()));
        
        // Build teaching modules list
        List<TeacherPortalDTO.TeachingModule> teachingModules = new ArrayList<>();
        long totalStudents = 0;
        long totalResources = 0;
        
        for (UUID moduleId : moduleIds) {
            Module module = moduleRepository.findById(moduleId).orElse(null);
            if (module == null) continue;
            
            // Force initialization of lazy-loaded filière to avoid serialization issues
            Filiere filiere = module.getFiliere();
            if (filiere != null) {
                Hibernate.initialize(filiere); // Force initialization
                filiere.getNom(); // Access property
            }
            
            TeacherPortalDTO.TeachingModule tm = new TeacherPortalDTO.TeachingModule();
            tm.setModule(module);
            tm.setFiliere(filiere);
            
            // Get resources for this module
            List<CourseResource> resources = courseResourceRepository.findByModuleId(moduleId);
            // Force initialization of lazy-loaded entities in resources
            // IMPORTANT: Replace module reference with the already-initialized module
            for (CourseResource resource : resources) {
                // Replace the lazy-loaded module with the already-initialized one
                resource.setModule(module); // Use the already-initialized module
                
                if (resource.getUploadedBy() != null) {
                    Hibernate.initialize(resource.getUploadedBy()); // Force initialization
                    resource.getUploadedBy().getNom(); // Access property
                }
            }
            tm.setResources(resources);
            totalResources += resources.size();
            
            // Get groups and student count
            List<String> groups = affectations.stream()
                    .filter(a -> {
                        // Force initialization if needed
                        if (a.getModule() != null) {
                            Hibernate.initialize(a.getModule()); // Force initialization
                            a.getModule().getNom(); // Access property
                            return a.getModule().getId().equals(moduleId);
                        }
                        return false;
                    })
                    .map(Affectation::getGroupeId)
                    .filter(Objects::nonNull)
                    .distinct()
                    .collect(Collectors.toList());
            tm.setGroups(groups);
            
            // Count students in these groups
            long studentCount = studentRepository.findAll().stream()
                    .filter(s -> s.getGroupe() != null && groups.contains(s.getGroupe()))
                    .count();
            tm.setStudentCount(studentCount);
            totalStudents += studentCount;
            
            teachingModules.add(tm);
        }
        
        dto.setTeachingModules(teachingModules);
        dto.setTotalStudents(totalStudents);
        dto.setTotalResources(totalResources);
        
        // Get teacher's schedules
        List<Schedule> schedules = scheduleRepository.findAll().stream()
                .filter(s -> s.getEnseignant() != null && s.getEnseignant().getId().equals(teacherId))
                .collect(Collectors.toList());
        
        // Force initialization of lazy-loaded entities in schedules
        for (Schedule schedule : schedules) {
            if (schedule.getModule() != null) {
                Hibernate.initialize(schedule.getModule()); // Force initialization
                schedule.getModule().getNom(); // Access property
                if (schedule.getModule().getFiliere() != null) {
                    Hibernate.initialize(schedule.getModule().getFiliere()); // Force initialization
                    schedule.getModule().getFiliere().getNom(); // Access property
                }
            }
            if (schedule.getEnseignant() != null) {
                Hibernate.initialize(schedule.getEnseignant()); // Force initialization
                schedule.getEnseignant().getNom(); // Access property
            }
            if (schedule.getSalle() != null) {
                Hibernate.initialize(schedule.getSalle()); // Force initialization
                schedule.getSalle().getNomSalle(); // Access property
            }
        }
        
        dto.setSchedules(schedules);
        
        logger.info("Teacher portal data retrieved for: {}", teacherId);
        return dto;
    }
}
