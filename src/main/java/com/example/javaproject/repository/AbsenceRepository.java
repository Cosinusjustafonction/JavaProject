package com.example.javaproject.repository;

import com.example.javaproject.model.Absence;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface AbsenceRepository extends JpaRepository<Absence, UUID> {
    List<Absence> findByScheduleIdAndDate(UUID scheduleId, LocalDate date);
    List<Absence> findByStudentId(UUID studentId);
}
