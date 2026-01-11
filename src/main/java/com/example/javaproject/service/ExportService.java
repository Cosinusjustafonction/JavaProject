package com.example.javaproject.service;

import com.example.javaproject.model.*;
import com.example.javaproject.repository.*;
import org.hibernate.Hibernate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Service for exporting data to CSV format.
 */
@Service
public class ExportService {

    private static final Logger logger = LoggerFactory.getLogger(ExportService.class);
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm");

    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final EvaluationRepository evaluationRepository;
    private final ScheduleRepository scheduleRepository;
    private final ModuleRepository moduleRepository;

    public ExportService(StudentRepository studentRepository, 
                        TeacherRepository teacherRepository,
                        EvaluationRepository evaluationRepository,
                        ScheduleRepository scheduleRepository,
                        ModuleRepository moduleRepository) {
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.evaluationRepository = evaluationRepository;
        this.scheduleRepository = scheduleRepository;
        this.moduleRepository = moduleRepository;
    }

    /**
     * Exports all students to CSV format.
     */
    @Transactional(readOnly = true)
    public String exportStudentsCsv() {
        logger.debug("Exporting students to CSV");
        List<Student> students = studentRepository.findAll();
        
        StringBuilder csv = new StringBuilder();
        csv.append("ID,Nom,Prénom,Email,Filière,Niveau,Groupe,Statut,Date Inscription\n");
        
        for (Student s : students) {
            Hibernate.initialize(s.getFiliere());
            csv.append(escapeCsv(s.getId().toString())).append(",");
            csv.append(escapeCsv(s.getNom())).append(",");
            csv.append(escapeCsv(s.getPrenom())).append(",");
            csv.append(escapeCsv(s.getEmail())).append(",");
            csv.append(escapeCsv(s.getFiliere() != null ? s.getFiliere().getNom() : "")).append(",");
            csv.append(s.getNiveau() != null ? s.getNiveau() : "").append(",");
            csv.append(escapeCsv(s.getGroupe())).append(",");
            csv.append(s.getStatut() != null ? s.getStatut().name() : "").append(",");
            csv.append(s.getDateInscription() != null ? s.getDateInscription().format(DATE_FORMATTER) : "");
            csv.append("\n");
        }
        
        logger.info("Exported {} students to CSV", students.size());
        return csv.toString();
    }

    /**
     * Exports all teachers to CSV format.
     */
    @Transactional(readOnly = true)
    public String exportTeachersCsv() {
        logger.debug("Exporting teachers to CSV");
        List<Teacher> teachers = teacherRepository.findAll();
        
        StringBuilder csv = new StringBuilder();
        csv.append("ID,Nom,Prénom,Email,Spécialité,Charge Horaire,Statut Emploi,Date Embauche\n");
        
        for (Teacher t : teachers) {
            csv.append(escapeCsv(t.getId().toString())).append(",");
            csv.append(escapeCsv(t.getNom())).append(",");
            csv.append(escapeCsv(t.getPrenom())).append(",");
            csv.append(escapeCsv(t.getEmail())).append(",");
            csv.append(escapeCsv(t.getSpecialite())).append(",");
            csv.append(t.getChargeHoraire() != null ? t.getChargeHoraire() : "").append(",");
            csv.append(t.getStatusEmploi() != null ? t.getStatusEmploi().name() : "").append(",");
            csv.append(t.getDateEmbauche() != null ? t.getDateEmbauche().format(DATE_FORMATTER) : "");
            csv.append("\n");
        }
        
        logger.info("Exported {} teachers to CSV", teachers.size());
        return csv.toString();
    }

    /**
     * Exports all evaluations/grades to CSV format.
     */
    @Transactional(readOnly = true)
    public String exportGradesCsv() {
        logger.debug("Exporting grades to CSV");
        List<Evaluation> evaluations = evaluationRepository.findAll();
        
        StringBuilder csv = new StringBuilder();
        csv.append("ID,Étudiant,Module,Note TP,Note DS,Note Projet,Participation,Note Finale,Remarques,Date\n");
        
        for (Evaluation e : evaluations) {
            Hibernate.initialize(e.getEtudiant());
            Hibernate.initialize(e.getModule());
            
            String studentName = "";
            if (e.getEtudiant() != null) {
                studentName = e.getEtudiant().getPrenom() + " " + e.getEtudiant().getNom();
            }
            
            csv.append(escapeCsv(e.getId().toString())).append(",");
            csv.append(escapeCsv(studentName)).append(",");
            csv.append(escapeCsv(e.getModule() != null ? e.getModule().getNom() : "")).append(",");
            csv.append(formatDecimal(e.getNoteTp())).append(",");
            csv.append(formatDecimal(e.getNoteDs())).append(",");
            csv.append(formatDecimal(e.getNoteProjet())).append(",");
            csv.append(formatDecimal(e.getParticipation())).append(",");
            csv.append(formatDecimal(e.getNoteFinale())).append(",");
            csv.append(escapeCsv(e.getRemarques())).append(",");
            csv.append(e.getDateEvaluation() != null ? e.getDateEvaluation().format(DATE_FORMATTER) : "");
            csv.append("\n");
        }
        
        logger.info("Exported {} evaluations to CSV", evaluations.size());
        return csv.toString();
    }

    /**
     * Exports all schedules to CSV format.
     */
    @Transactional(readOnly = true)
    public String exportSchedulesCsv() {
        logger.debug("Exporting schedules to CSV");
        List<Schedule> schedules = scheduleRepository.findAll();
        
        StringBuilder csv = new StringBuilder();
        csv.append("ID,Jour,Heure Début,Heure Fin,Module,Enseignant,Salle,Type Séance,Groupe\n");
        
        for (Schedule s : schedules) {
            Hibernate.initialize(s.getModule());
            Hibernate.initialize(s.getEnseignant());
            Hibernate.initialize(s.getSalle());
            
            String teacherName = "";
            if (s.getEnseignant() != null) {
                teacherName = s.getEnseignant().getPrenom() + " " + s.getEnseignant().getNom();
            }
            
            csv.append(escapeCsv(s.getId().toString())).append(",");
            csv.append(s.getJourSemaine() != null ? s.getJourSemaine() : "").append(",");
            csv.append(s.getHeureDebut() != null ? s.getHeureDebut().toString() : "").append(",");
            csv.append(s.getHeureFin() != null ? s.getHeureFin().toString() : "").append(",");
            csv.append(escapeCsv(s.getModule() != null ? s.getModule().getNom() : "")).append(",");
            csv.append(escapeCsv(teacherName)).append(",");
            csv.append(escapeCsv(s.getSalle() != null ? s.getSalle().getNomSalle() : "")).append(",");
            csv.append(s.getTypeSeance() != null ? s.getTypeSeance().name() : "").append(",");
            csv.append(escapeCsv(s.getGroupeId()));
            csv.append("\n");
        }
        
        logger.info("Exported {} schedules to CSV", schedules.size());
        return csv.toString();
    }

    /**
     * Exports all modules to CSV format.
     */
    @Transactional(readOnly = true)
    public String exportModulesCsv() {
        logger.debug("Exporting modules to CSV");
        List<com.example.javaproject.model.Module> modules = moduleRepository.findAll();
        
        StringBuilder csv = new StringBuilder();
        csv.append("ID,Nom,Filière,Semestre,Volume Horaire,Enseignant Responsable,Statut\n");
        
        for (com.example.javaproject.model.Module m : modules) {
            Hibernate.initialize(m.getFiliere());
            Hibernate.initialize(m.getEnseignantResponsable());
            
            String teacherName = "";
            if (m.getEnseignantResponsable() != null) {
                teacherName = m.getEnseignantResponsable().getPrenom() + " " + m.getEnseignantResponsable().getNom();
            }
            
            csv.append(escapeCsv(m.getId().toString())).append(",");
            csv.append(escapeCsv(m.getNom())).append(",");
            csv.append(escapeCsv(m.getFiliere() != null ? m.getFiliere().getNom() : "")).append(",");
            csv.append(m.getSemestre() != null ? m.getSemestre() : "").append(",");
            csv.append(m.getVolumeHoraire() != null ? m.getVolumeHoraire() : "").append(",");
            csv.append(escapeCsv(teacherName)).append(",");
            csv.append(m.getStatut() != null ? m.getStatut().name() : "");
            csv.append("\n");
        }
        
        logger.info("Exported {} modules to CSV", modules.size());
        return csv.toString();
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }

    private String formatDecimal(BigDecimal value) {
        return value != null ? value.toString() : "";
    }
}
