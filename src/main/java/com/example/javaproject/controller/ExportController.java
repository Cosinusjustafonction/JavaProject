package com.example.javaproject.controller;

import com.example.javaproject.service.ExportService;
import com.example.javaproject.service.TranscriptService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.UUID;

/**
 * REST controller for data export operations.
 */
@RestController
@RequestMapping("/api/v1/export")
@Tag(name = "Export", description = "Data export endpoints for CSV and transcripts")
public class ExportController {

    private static final Logger logger = LoggerFactory.getLogger(ExportController.class);

    private final ExportService exportService;
    private final TranscriptService transcriptService;

    public ExportController(ExportService exportService, TranscriptService transcriptService) {
        this.exportService = exportService;
        this.transcriptService = transcriptService;
    }

    @GetMapping("/students/csv")
    @Operation(summary = "Export students to CSV", description = "Exports all students data as CSV file")
    public ResponseEntity<byte[]> exportStudentsCsv() {
        logger.debug("GET /api/v1/export/students/csv - Exporting students");
        String csv = exportService.exportStudentsCsv();
        return createCsvResponse(csv, "students.csv");
    }

    @GetMapping("/teachers/csv")
    @Operation(summary = "Export teachers to CSV", description = "Exports all teachers data as CSV file")
    public ResponseEntity<byte[]> exportTeachersCsv() {
        logger.debug("GET /api/v1/export/teachers/csv - Exporting teachers");
        String csv = exportService.exportTeachersCsv();
        return createCsvResponse(csv, "teachers.csv");
    }

    @GetMapping("/grades/csv")
    @Operation(summary = "Export grades to CSV", description = "Exports all grades/evaluations as CSV file")
    public ResponseEntity<byte[]> exportGradesCsv() {
        logger.debug("GET /api/v1/export/grades/csv - Exporting grades");
        String csv = exportService.exportGradesCsv();
        return createCsvResponse(csv, "grades.csv");
    }

    @GetMapping("/schedules/csv")
    @Operation(summary = "Export schedules to CSV", description = "Exports all schedules as CSV file")
    public ResponseEntity<byte[]> exportSchedulesCsv() {
        logger.debug("GET /api/v1/export/schedules/csv - Exporting schedules");
        String csv = exportService.exportSchedulesCsv();
        return createCsvResponse(csv, "schedules.csv");
    }

    @GetMapping("/modules/csv")
    @Operation(summary = "Export modules to CSV", description = "Exports all modules as CSV file")
    public ResponseEntity<byte[]> exportModulesCsv() {
        logger.debug("GET /api/v1/export/modules/csv - Exporting modules");
        String csv = exportService.exportModulesCsv();
        return createCsvResponse(csv, "modules.csv");
    }

    @GetMapping("/transcript/{studentId}")
    @Operation(summary = "Generate student transcript", description = "Generates an HTML transcript for a student")
    public ResponseEntity<byte[]> generateTranscript(
            @Parameter(description = "Student ID") @PathVariable UUID studentId) {
        logger.debug("GET /api/v1/export/transcript/{} - Generating transcript", studentId);
        String html = transcriptService.generateTranscriptHtml(studentId);
        
        byte[] content = html.getBytes(StandardCharsets.UTF_8);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_HTML);
        headers.setContentDispositionFormData("inline", "transcript_" + studentId + ".html");
        headers.setContentLength(content.length);
        
        return ResponseEntity.ok().headers(headers).body(content);
    }

    private ResponseEntity<byte[]> createCsvResponse(String csv, String filename) {
        byte[] content = csv.getBytes(StandardCharsets.UTF_8);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(new MediaType("text", "csv", StandardCharsets.UTF_8));
        headers.setContentDispositionFormData("attachment", filename);
        headers.setContentLength(content.length);
        
        return ResponseEntity.ok().headers(headers).body(content);
    }
}
