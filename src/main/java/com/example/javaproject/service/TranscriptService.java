package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Evaluation;
import com.example.javaproject.model.Student;
import com.example.javaproject.repository.EvaluationRepository;
import com.example.javaproject.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

/**
 * Service for generating student transcripts.
 */
@Service
public class TranscriptService {

    private static final Logger logger = LoggerFactory.getLogger(TranscriptService.class);

    private final StudentRepository studentRepository;
    private final EvaluationRepository evaluationRepository;

    public TranscriptService(StudentRepository studentRepository, EvaluationRepository evaluationRepository) {
        this.studentRepository = studentRepository;
        this.evaluationRepository = evaluationRepository;
    }

    /**
     * Generates a transcript HTML for a student.
     */
    @Transactional(readOnly = true)
    public String generateTranscriptHtml(UUID studentId) {
        logger.debug("Generating transcript for student: {}", studentId);

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        List<Evaluation> evaluations = evaluationRepository.findByEtudiantId(studentId);
        
        // Calculate GPA (average of all final grades on scale of 4)
        BigDecimal totalGrades = BigDecimal.ZERO;
        int count = 0;
        for (Evaluation eval : evaluations) {
            if (eval.getNoteFinale() != null) {
                totalGrades = totalGrades.add(eval.getNoteFinale());
                count++;
            }
        }
        BigDecimal average = count > 0 
            ? totalGrades.divide(BigDecimal.valueOf(count), 2, RoundingMode.HALF_UP) 
            : BigDecimal.ZERO;
        BigDecimal gpa = average.divide(BigDecimal.valueOf(5), 2, RoundingMode.HALF_UP); // Convert 20-scale to 4-scale

        StringBuilder html = new StringBuilder();
        html.append("<!DOCTYPE html><html><head><meta charset='UTF-8'>");
        html.append("<style>");
        html.append("body{font-family:'Segoe UI',Arial,sans-serif;margin:40px;color:#333}");
        html.append(".header{text-align:center;border-bottom:3px solid #1976d2;padding-bottom:20px;margin-bottom:30px}");
        html.append(".logo{font-size:28px;font-weight:bold;color:#1976d2}");
        html.append(".title{font-size:24px;margin-top:10px;color:#666}");
        html.append(".student-info{background:#f5f5f5;padding:20px;border-radius:8px;margin-bottom:30px}");
        html.append(".info-row{display:flex;margin:8px 0}");
        html.append(".label{font-weight:bold;width:150px;color:#555}");
        html.append("table{width:100%;border-collapse:collapse;margin-top:20px}");
        html.append("th{background:#1976d2;color:white;padding:12px;text-align:left}");
        html.append("td{padding:10px;border-bottom:1px solid #ddd}");
        html.append("tr:hover{background:#f9f9f9}");
        html.append(".summary{background:#e3f2fd;padding:20px;border-radius:8px;margin-top:30px}");
        html.append(".gpa{font-size:24px;color:#1976d2;font-weight:bold}");
        html.append(".footer{margin-top:40px;text-align:center;color:#888;font-size:12px}");
        html.append(".grade-pass{color:#2e7d32}.grade-fail{color:#c62828}");
        html.append("</style></head><body>");

        // Header
        html.append("<div class='header'>");
        html.append("<div class='logo'>🎓 University Academic System</div>");
        html.append("<div class='title'>Official Academic Transcript</div>");
        html.append("</div>");

        // Student Information
        html.append("<div class='student-info'>");
        html.append("<div class='info-row'><span class='label'>Student Name:</span><span>")
            .append(student.getPrenom()).append(" ").append(student.getNom()).append("</span></div>");
        html.append("<div class='info-row'><span class='label'>Email:</span><span>")
            .append(student.getEmail()).append("</span></div>");
        html.append("<div class='info-row'><span class='label'>Program:</span><span>")
            .append(student.getFiliere() != null ? student.getFiliere().getNom() : "N/A").append("</span></div>");
        html.append("<div class='info-row'><span class='label'>Year:</span><span>")
            .append(student.getNiveau()).append("</span></div>");
        html.append("<div class='info-row'><span class='label'>Group:</span><span>")
            .append(student.getGroupe() != null ? student.getGroupe() : "N/A").append("</span></div>");
        html.append("<div class='info-row'><span class='label'>Status:</span><span>")
            .append(student.getStatut() != null ? student.getStatut().name() : "ACTIVE").append("</span></div>");
        html.append("</div>");

        // Grades Table
        html.append("<h3>📚 Academic Record</h3>");
        html.append("<table>");
        html.append("<tr><th>Module</th><th>TP (20%)</th><th>DS (40%)</th><th>Project (30%)</th>");
        html.append("<th>Participation (10%)</th><th>Final Grade</th><th>Status</th></tr>");

        for (Evaluation eval : evaluations) {
            String moduleName = eval.getModule() != null ? eval.getModule().getNom() : "N/A";
            BigDecimal finalGrade = eval.getNoteFinale() != null ? eval.getNoteFinale() : BigDecimal.ZERO;
            boolean passed = finalGrade.compareTo(BigDecimal.valueOf(10)) >= 0;
            
            html.append("<tr>");
            html.append("<td>").append(moduleName).append("</td>");
            html.append("<td>").append(formatGrade(eval.getNoteTp())).append("</td>");
            html.append("<td>").append(formatGrade(eval.getNoteDs())).append("</td>");
            html.append("<td>").append(formatGrade(eval.getNoteProjet())).append("</td>");
            html.append("<td>").append(formatGrade(eval.getParticipation())).append("</td>");
            html.append("<td><strong>").append(formatGrade(finalGrade)).append("/20</strong></td>");
            html.append("<td class='").append(passed ? "grade-pass" : "grade-fail").append("'>")
                .append(passed ? "✓ Passed" : "✗ Failed").append("</td>");
            html.append("</tr>");
        }
        html.append("</table>");

        // Summary
        html.append("<div class='summary'>");
        html.append("<h3>📊 Academic Summary</h3>");
        html.append("<div class='info-row'><span class='label'>Total Modules:</span><span>")
            .append(evaluations.size()).append("</span></div>");
        html.append("<div class='info-row'><span class='label'>Average Grade:</span><span>")
            .append(average).append("/20</span></div>");
        html.append("<div class='info-row'><span class='label'>GPA (4.0 Scale):</span><span class='gpa'>")
            .append(gpa).append("</span></div>");
        html.append("</div>");

        // Footer
        html.append("<div class='footer'>");
        html.append("<p>Generated on: ").append(LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"))).append("</p>");
        html.append("<p>This is an official document from the University Academic System.</p>");
        html.append("</div>");

        html.append("</body></html>");

        logger.info("Transcript generated for student: {}", studentId);
        return html.toString();
    }

    private String formatGrade(BigDecimal grade) {
        return grade != null ? grade.setScale(2, RoundingMode.HALF_UP).toString() : "-";
    }
}
