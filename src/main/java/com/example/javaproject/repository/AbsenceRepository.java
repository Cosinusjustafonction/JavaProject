package com.example.javaproject.repository;

import com.example.javaproject.model.Absence;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface AbsenceRepository extends JpaRepository<Absence, UUID> {
    @Query("SELECT a FROM Absence a WHERE a.scheduleId = :scheduleId AND a.date = :date AND a.deleted = false")
    List<Absence> findByScheduleIdAndDate(@Param("scheduleId") UUID scheduleId, @Param("date") LocalDate date);
    
    @Query("SELECT a FROM Absence a WHERE a.studentId = :studentId AND a.deleted = false")
    List<Absence> findByStudentId(@Param("studentId") UUID studentId);
    
    @Query("SELECT a FROM Absence a WHERE a.deleted = false")
    List<Absence> findAllActive();
    
    @Query("SELECT a FROM Absence a WHERE a.deleted = true")
    List<Absence> findAllDeleted();
}
