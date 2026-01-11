package com.example.javaproject.service;

import com.example.javaproject.model.Schedule;
import com.example.javaproject.repository.ScheduleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.UUID;

@Service
public class ScheduleService {
    @Autowired
    private ScheduleRepository scheduleRepository;

    public List<Schedule> getAllSchedules() {
        return scheduleRepository.findAll();
    }

    public Schedule createSchedule(Schedule schedule) {
        if (hasConflict(schedule)) {
            throw new RuntimeException("Scheduling conflict detected!");
        }
        return scheduleRepository.save(schedule);
    }

    private boolean hasConflict(Schedule newSchedule) {
        List<Schedule> overlaps = scheduleRepository.findOverlappingSchedules(
                newSchedule.getJourSemaine(),
                newSchedule.getHeureDebut(),
                newSchedule.getHeureFin()
        );

        for (Schedule existing : overlaps) {
            // Check if it's the same schedule being updated
            if (newSchedule.getId() != null && existing.getId().equals(newSchedule.getId())) continue;

            if (existing.getSalle() != null && newSchedule.getSalle() != null &&
                existing.getSalle().getId().equals(newSchedule.getSalle().getId())) return true;
            
            if (existing.getEnseignant() != null && newSchedule.getEnseignant() != null &&
                existing.getEnseignant().getId().equals(newSchedule.getEnseignant().getId())) return true;
            
            if (existing.getGroupeId() != null && existing.getGroupeId().equals(newSchedule.getGroupeId())) return true;
        }
        return false;
    }
}
