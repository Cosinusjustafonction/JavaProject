package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.Absence;
import com.example.javaproject.service.AbsenceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

/**
 * REST controller for absence management operations.
 */
@RestController
@RequestMapping("/api/v1/absences")
@Tag(name = "Absences", description = "Absence marking endpoints")
public class AbsenceController {

    private static final Logger logger = LoggerFactory.getLogger(AbsenceController.class);

    private final AbsenceService absenceService;

    public AbsenceController(AbsenceService absenceService) {
        this.absenceService = absenceService;
    }

    @PostMapping("/mark")
    @Operation(summary = "Mark student absence", description = "Marks a student as absent for a specific class session")
    public ResponseEntity<ApiResponse<Absence>> markAbsence(
            @Parameter(description = "Schedule ID") @RequestParam UUID scheduleId,
            @Parameter(description = "Student ID") @RequestParam UUID studentId,
            @Parameter(description = "Date (YYYY-MM-DD)") @RequestParam String date,
            @Parameter(description = "Teacher ID") @RequestParam UUID teacherId,
            @Parameter(description = "Reason (optional)") @RequestParam(required = false) String reason) {
        logger.debug("POST /api/v1/absences/mark - Marking absence for schedule {} student {}", scheduleId, studentId);
        Absence absence = absenceService.markAbsence(scheduleId, studentId, LocalDate.parse(date), teacherId, reason);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Absence marked successfully", absence));
    }

    @PostMapping("/batch-mark")
    @Operation(summary = "Batch mark absences", description = "Marks absences for multiple students in a class session")
    public ResponseEntity<ApiResponse<List<Absence>>> batchMarkAbsences(
            @Parameter(description = "Schedule ID") @RequestParam UUID scheduleId,
            @Parameter(description = "Date (YYYY-MM-DD)") @RequestParam String date,
            @Parameter(description = "Teacher ID") @RequestParam UUID teacherId,
            @RequestBody Map<String, Object> request) {
        logger.debug("POST /api/v1/absences/batch-mark - Batch marking absences for schedule {}", scheduleId);
        @SuppressWarnings("unchecked")
        List<String> absentStudentIds = (List<String>) request.get("absentStudentIds");
        List<Absence> absences = absenceService.batchMarkAbsences(scheduleId, absentStudentIds, 
                LocalDate.parse(date), teacherId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Absences marked successfully", absences));
    }

    @GetMapping("/schedule/{scheduleId}/date/{date}")
    @Operation(summary = "Get absences for schedule on date", description = "Retrieves all absences for a schedule on a specific date")
    public ResponseEntity<ApiResponse<List<Absence>>> getAbsencesForSchedule(
            @Parameter(description = "Schedule ID") @PathVariable UUID scheduleId,
            @Parameter(description = "Date (YYYY-MM-DD)") @PathVariable String date) {
        logger.debug("GET /api/v1/absences/schedule/{}/date/{} - Retrieving absences", scheduleId, date);
        List<Absence> absences = absenceService.getAbsencesForSchedule(scheduleId, LocalDate.parse(date));
        return ResponseEntity.ok(ApiResponse.success("Absences retrieved successfully", absences));
    }

    @GetMapping("/student/{studentId}")
    @Operation(summary = "Get student absences", description = "Retrieves all absences for a student")
    public ResponseEntity<ApiResponse<List<Absence>>> getStudentAbsences(
            @Parameter(description = "Student ID") @PathVariable UUID studentId) {
        logger.debug("GET /api/v1/absences/student/{} - Retrieving absences", studentId);
        List<Absence> absences = absenceService.getAbsencesForStudent(studentId);
        return ResponseEntity.ok(ApiResponse.success("Absences retrieved successfully", absences));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete absence", description = "Soft deletes an absence record (kept in database for backup)")
    public ResponseEntity<ApiResponse<Void>> deleteAbsence(
            @Parameter(description = "Absence ID") @PathVariable UUID id) {
        logger.debug("DELETE /api/v1/absences/{} - Soft deleting absence", id);
        absenceService.deleteAbsence(id);
        return ResponseEntity.ok(ApiResponse.success("Absence deleted successfully (backup preserved)", null));
    }

    @PostMapping("/{id}/restore")
    @Operation(summary = "Restore deleted absence", description = "Restores a soft-deleted absence record")
    public ResponseEntity<ApiResponse<Void>> restoreAbsence(
            @Parameter(description = "Absence ID") @PathVariable UUID id) {
        logger.debug("POST /api/v1/absences/{}/restore - Restoring absence", id);
        absenceService.restoreAbsence(id);
        return ResponseEntity.ok(ApiResponse.success("Absence restored successfully", null));
    }

    @GetMapping("/deleted")
    @Operation(summary = "Get deleted absences", description = "Retrieves all soft-deleted absence records for backup/audit purposes")
    public ResponseEntity<ApiResponse<List<Absence>>> getDeletedAbsences() {
        logger.debug("GET /api/v1/absences/deleted - Retrieving deleted absences");
        List<Absence> deletedAbsences = absenceService.getDeletedAbsences();
        return ResponseEntity.ok(ApiResponse.success("Deleted absences retrieved successfully", deletedAbsences));
    }
}
