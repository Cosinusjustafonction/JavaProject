package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.Schedule;
import com.example.javaproject.service.ScheduleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST controller for schedule management operations.
 */
@RestController
@RequestMapping("/api/v1/schedules")
@Tag(name = "Schedules", description = "Schedule management endpoints")
public class ScheduleController {

    private static final Logger logger = LoggerFactory.getLogger(ScheduleController.class);

    private final ScheduleService scheduleService;

    public ScheduleController(ScheduleService scheduleService) {
        this.scheduleService = scheduleService;
    }

    @GetMapping
    @Operation(summary = "Get all schedules", description = "Retrieves a list of all schedules")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved schedules")
    })
    public ResponseEntity<ApiResponse<List<Schedule>>> getAllSchedules() {
        logger.debug("GET /api/v1/schedules - Retrieving all schedules");
        List<Schedule> schedules = scheduleService.getAllSchedules();
        return ResponseEntity.ok(ApiResponse.success("Schedules retrieved successfully", schedules));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get schedule by ID", description = "Retrieves a schedule by its ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Schedule found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Schedule not found")
    })
    public ResponseEntity<ApiResponse<Schedule>> getScheduleById(
            @Parameter(description = "Schedule ID", required = true) @PathVariable UUID id) {
        logger.debug("GET /api/v1/schedules/{} - Retrieving schedule", id);
        Schedule schedule = scheduleService.getScheduleById(id);
        return ResponseEntity.ok(ApiResponse.success("Schedule retrieved successfully", schedule));
    }

    @PostMapping
    @Operation(summary = "Create schedule", description = "Creates a new schedule with conflict detection")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Schedule created successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Scheduling conflict or validation error")
    })
    public ResponseEntity<ApiResponse<Schedule>> createSchedule(@Valid @RequestBody Schedule schedule) {
        logger.debug("POST /api/v1/schedules - Creating new schedule");
        Schedule createdSchedule = scheduleService.createSchedule(schedule);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Schedule created successfully", createdSchedule));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update schedule", description = "Updates an existing schedule")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Schedule updated successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Schedule not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Scheduling conflict or validation error")
    })
    public ResponseEntity<ApiResponse<Schedule>> updateSchedule(
            @Parameter(description = "Schedule ID", required = true) @PathVariable UUID id,
            @Valid @RequestBody Schedule scheduleDetails) {
        logger.debug("PUT /api/v1/schedules/{} - Updating schedule", id);
        Schedule updatedSchedule = scheduleService.updateSchedule(id, scheduleDetails);
        return ResponseEntity.ok(ApiResponse.success("Schedule updated successfully", updatedSchedule));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete schedule", description = "Deletes a schedule by ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Schedule deleted successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Schedule not found")
    })
    public ResponseEntity<ApiResponse<Void>> deleteSchedule(
            @Parameter(description = "Schedule ID", required = true) @PathVariable UUID id) {
        logger.debug("DELETE /api/v1/schedules/{} - Deleting schedule", id);
        scheduleService.deleteSchedule(id);
        return ResponseEntity.ok(ApiResponse.success("Schedule deleted successfully", null));
    }

    @PostMapping("/check-conflicts")
    @Operation(summary = "Check schedule conflicts", description = "Checks if a schedule has conflicts without creating it")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Conflict check completed")
    })
    public ResponseEntity<ApiResponse<Boolean>> checkConflicts(@Valid @RequestBody Schedule schedule) {
        logger.debug("POST /api/v1/schedules/check-conflicts - Checking conflicts");
        boolean hasConflict = scheduleService.checkConflicts(schedule);
        return ResponseEntity.ok(ApiResponse.success(
                hasConflict ? "Conflict detected" : "No conflicts detected",
                hasConflict));
    }
}
