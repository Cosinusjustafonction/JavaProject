package com.example.javaproject.repository;

import com.example.javaproject.model.Schedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

public interface ScheduleRepository extends JpaRepository<Schedule, UUID> {
    @Query("SELECT s FROM Schedule s WHERE s.jourSemaine = :jour " +
           "AND ((s.heureDebut < :fin AND s.heureFin > :debut))")
    List<Schedule> findOverlappingSchedules(@Param("jour") String jour, 
                                            @Param("debut") LocalTime debut, 
                                            @Param("fin") LocalTime fin);
}
