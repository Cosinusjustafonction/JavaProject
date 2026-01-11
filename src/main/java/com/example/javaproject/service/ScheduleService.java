package com.example.javaproject.service;

import com.example.javaproject.exception.BusinessException;
import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Schedule;
import com.example.javaproject.repository.ScheduleRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service for schedule management operations.
 */
@Service
public class ScheduleService {
    
    private static final Logger logger = LoggerFactory.getLogger(ScheduleService.class);
    
    private final ScheduleRepository scheduleRepository;

    public ScheduleService(ScheduleRepository scheduleRepository) {
        this.scheduleRepository = scheduleRepository;
    }

    /**
     * Retrieves all schedules.
     *
     * @return list of all schedules
     */
    @Transactional(readOnly = true)
    public List<Schedule> getAllSchedules() {
        logger.debug("Retrieving all schedules");
        List<Schedule> schedules = scheduleRepository.findAll();
        logger.info("Retrieved {} schedules", schedules.size());
        return schedules;
    }

    /**
     * Retrieves a schedule by ID.
     *
     * @param id the schedule ID
     * @return the schedule
     * @throws ResourceNotFoundException if schedule not found
     */
    @Transactional(readOnly = true)
    public Schedule getScheduleById(UUID id) {
        logger.debug("Retrieving schedule with ID: {}", id);
        return scheduleRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Schedule not found with ID: {}", id);
                    return new ResourceNotFoundException("Schedule", "id", id);
                });
    }

    /**
     * Creates a new schedule with conflict detection.
     *
     * @param schedule the schedule to create
     * @return the created schedule
     * @throws BusinessException if scheduling conflict detected
     */
    @Transactional
    public Schedule createSchedule(Schedule schedule) {
        logger.debug("Creating new schedule for module: {}", schedule.getModule());
        String conflictMessage = checkConflictDetails(schedule);
        if (conflictMessage != null) {
            logger.warn("Scheduling conflict detected for schedule: {}", conflictMessage);
            throw new BusinessException(conflictMessage);
        }
        Schedule savedSchedule = scheduleRepository.save(schedule);
        logger.info("Schedule created successfully with ID: {}", savedSchedule.getId());
        return savedSchedule;
    }

    /**
     * Updates an existing schedule.
     *
     * @param id the schedule ID
     * @param scheduleDetails the updated schedule details
     * @return the updated schedule
     * @throws ResourceNotFoundException if schedule not found
     * @throws BusinessException if scheduling conflict detected
     */
    @Transactional
    public Schedule updateSchedule(UUID id, Schedule scheduleDetails) {
        logger.debug("Updating schedule with ID: {}", id);
        Schedule schedule = getScheduleById(id);
        
        // Update fields
        schedule.setModule(scheduleDetails.getModule());
        schedule.setEnseignant(scheduleDetails.getEnseignant());
        schedule.setGroupeId(scheduleDetails.getGroupeId());
        schedule.setSalle(scheduleDetails.getSalle());
        schedule.setJourSemaine(scheduleDetails.getJourSemaine());
        schedule.setHeureDebut(scheduleDetails.getHeureDebut());
        schedule.setHeureFin(scheduleDetails.getHeureFin());
        schedule.setTypeSeance(scheduleDetails.getTypeSeance());
        schedule.setSemaine(scheduleDetails.getSemaine());
        schedule.setAnneeAcademique(scheduleDetails.getAnneeAcademique());
        
        String conflictMessage = checkConflictDetails(schedule);
        if (conflictMessage != null) {
            logger.warn("Scheduling conflict detected for schedule update: {}", conflictMessage);
            throw new BusinessException(conflictMessage);
        }
        
        Schedule updatedSchedule = scheduleRepository.save(schedule);
        logger.info("Schedule updated successfully with ID: {}", updatedSchedule.getId());
        return updatedSchedule;
    }

    /**
     * Deletes a schedule by ID.
     *
     * @param id the schedule ID
     * @throws ResourceNotFoundException if schedule not found
     */
    @Transactional
    public void deleteSchedule(UUID id) {
        logger.debug("Deleting schedule with ID: {}", id);
        if (!scheduleRepository.existsById(id)) {
            logger.warn("Attempted to delete non-existent schedule with ID: {}", id);
            throw new ResourceNotFoundException("Schedule", "id", id);
        }
        scheduleRepository.deleteById(id);
        logger.info("Schedule deleted successfully with ID: {}", id);
    }

    /**
     * Checks for scheduling conflicts and returns a detailed conflict message.
     *
     * @param newSchedule the schedule to check
     * @return conflict message if conflict exists, null otherwise
     */
    private String checkConflictDetails(Schedule newSchedule) {
        List<Schedule> overlaps = scheduleRepository.findOverlappingSchedules(
                newSchedule.getJourSemaine(),
                newSchedule.getHeureDebut(),
                newSchedule.getHeureFin()
        );

        for (Schedule existing : overlaps) {
            // Check if it's the same schedule being updated
            if (newSchedule.getId() != null && existing.getId().equals(newSchedule.getId())) {
                continue;
            }

            // Check room conflict
            if (existing.getSalle() != null && newSchedule.getSalle() != null &&
                existing.getSalle().getId().equals(newSchedule.getSalle().getId())) {
                String roomName = existing.getSalle().getNomSalle() != null ? existing.getSalle().getNomSalle() : "Room";
                logger.debug("Room conflict detected: {}", newSchedule.getSalle().getId());
                return String.format("Room conflict: %s is already booked on %s from %s to %s (Module: %s)",
                    roomName, existing.getJourSemaine(), existing.getHeureDebut(), existing.getHeureFin(),
                    existing.getModule() != null ? existing.getModule().getNom() : "Unknown");
            }
            
            // Check teacher conflict
            if (existing.getEnseignant() != null && newSchedule.getEnseignant() != null &&
                existing.getEnseignant().getId().equals(newSchedule.getEnseignant().getId())) {
                String teacherName = existing.getEnseignant().getPrenom() + " " + existing.getEnseignant().getNom();
                logger.debug("Teacher conflict detected: {}", newSchedule.getEnseignant().getId());
                return String.format("Teacher conflict: %s already has a class on %s from %s to %s (Module: %s, Room: %s)",
                    teacherName, existing.getJourSemaine(), existing.getHeureDebut(), existing.getHeureFin(),
                    existing.getModule() != null ? existing.getModule().getNom() : "Unknown",
                    existing.getSalle() != null ? existing.getSalle().getNomSalle() : "Unknown");
            }
            
            // Check group conflict
            if (existing.getGroupeId() != null && newSchedule.getGroupeId() != null &&
                !existing.getGroupeId().isEmpty() && existing.getGroupeId().equals(newSchedule.getGroupeId())) {
                logger.debug("Group conflict detected: {}", newSchedule.getGroupeId());
                return String.format("Group conflict: Group %s already has a class on %s from %s to %s (Module: %s, Room: %s)",
                    existing.getGroupeId(), existing.getJourSemaine(), existing.getHeureDebut(), existing.getHeureFin(),
                    existing.getModule() != null ? existing.getModule().getNom() : "Unknown",
                    existing.getSalle() != null ? existing.getSalle().getNomSalle() : "Unknown");
            }
        }
        return null;
    }

    /**
     * Checks for scheduling conflicts.
     *
     * @param newSchedule the schedule to check
     * @return true if conflict exists, false otherwise
     */
    private boolean hasConflict(Schedule newSchedule) {
        return checkConflictDetails(newSchedule) != null;
    }

    /**
     * Checks for scheduling conflicts (public method for conflict checking endpoint).
     *
     * @param schedule the schedule to check
     * @return true if conflict exists, false otherwise
     */
    @Transactional(readOnly = true)
    public boolean checkConflicts(Schedule schedule) {
        logger.debug("Checking conflicts for schedule");
        return hasConflict(schedule);
    }
}
