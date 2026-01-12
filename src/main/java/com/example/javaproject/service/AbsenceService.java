package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Absence;
import com.example.javaproject.model.Schedule;
import com.example.javaproject.model.Student;
import com.example.javaproject.repository.AbsenceRepository;
import com.example.javaproject.repository.ScheduleRepository;
import com.example.javaproject.repository.StudentRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class AbsenceService {
    private static final Logger logger = LoggerFactory.getLogger(AbsenceService.class);

    private final AbsenceRepository absenceRepository;
    private final ScheduleRepository scheduleRepository;
    private final StudentRepository studentRepository;

    public AbsenceService(AbsenceRepository absenceRepository,
                          ScheduleRepository scheduleRepository,
                          StudentRepository studentRepository) {
        this.absenceRepository = absenceRepository;
        this.scheduleRepository = scheduleRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional
    public Absence markAbsence(UUID scheduleId, UUID studentId, LocalDate date, UUID teacherId, String reason) {
        logger.debug("Marking absence for student {} on schedule {} date {}", studentId, scheduleId, date);
        Schedule schedule = scheduleRepository.findById(scheduleId)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule", "id", scheduleId));
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));

        Absence absence = new Absence();
        absence.setSchedule(schedule);
        absence.setStudent(student);
        absence.setDate(date);
        absence.setMarkedBy(teacherId);
        absence.setMarkedAt(LocalDateTime.now());
        absence.setReason(reason);

        Absence saved = absenceRepository.save(absence);
        logger.info("Saved absence {} for student {}", saved.getId(), studentId);
        return saved;
    }

    @Transactional(readOnly = true)
    public List<Absence> getAbsencesForSchedule(UUID scheduleId, LocalDate date) {
        return absenceRepository.findByScheduleIdAndDate(scheduleId, date);
    }

    @Transactional(readOnly = true)
    public List<Absence> getAbsencesForStudent(UUID studentId) {
        return absenceRepository.findByStudentId(studentId);
    }

    @Transactional
    public List<Absence> batchMarkAbsences(UUID scheduleId, List<String> absentStudentIds, LocalDate date, UUID teacherId) {
        logger.debug("Batch marking {} absences for schedule {}", absentStudentIds.size(), scheduleId);
        List<Absence> absences = new java.util.ArrayList<>();
        for (String studentIdStr : absentStudentIds) {
            UUID studentId = UUID.fromString(studentIdStr);
            try {
                Absence absence = markAbsence(scheduleId, studentId, date, teacherId, null);
                absences.add(absence);
            } catch (Exception e) {
                logger.warn("Failed to mark absence for student {}: {}", studentId, e.getMessage());
            }
        }
        return absences;
    }

    @Transactional
    public void deleteAbsence(UUID id) {
        logger.debug("Deleting absence with ID: {}", id);
        Absence absence = absenceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Absence", "id", id));
        
        // Soft delete: mark as deleted instead of physical deletion
        absence.setDeleted(true);
        absence.setDeletedAt(LocalDateTime.now());
        absenceRepository.save(absence);
        logger.info("Absence soft-deleted successfully with ID: {}", id);
    }

    @Transactional
    public void restoreAbsence(UUID id) {
        logger.debug("Restoring deleted absence with ID: {}", id);
        Absence absence = absenceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Absence", "id", id));
        
        // Restore: undo soft delete
        absence.setDeleted(false);
        absence.setDeletedAt(null);
        absenceRepository.save(absence);
        logger.info("Absence restored successfully with ID: {}", id);
    }

    @Transactional(readOnly = true)
    public List<Absence> getDeletedAbsences() {
        return absenceRepository.findAllDeleted();
    }
}
