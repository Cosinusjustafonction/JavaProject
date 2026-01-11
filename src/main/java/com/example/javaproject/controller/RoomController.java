package com.example.javaproject.controller;

import com.example.javaproject.dto.ApiResponse;
import com.example.javaproject.model.Room;
import com.example.javaproject.service.RoomService;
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
 * REST controller for room management operations.
 */
@RestController
@RequestMapping("/api/v1/rooms")
@Tag(name = "Rooms", description = "Room management endpoints")
public class RoomController {

    private static final Logger logger = LoggerFactory.getLogger(RoomController.class);

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    @Operation(summary = "Get all rooms", description = "Retrieves a list of all rooms")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Successfully retrieved rooms")
    })
    public ResponseEntity<ApiResponse<List<Room>>> getAllRooms() {
        logger.debug("GET /api/v1/rooms - Retrieving all rooms");
        List<Room> rooms = roomService.getAllRooms();
        return ResponseEntity.ok(ApiResponse.success("Rooms retrieved successfully", rooms));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get room by ID", description = "Retrieves a room by its ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Room found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Room not found")
    })
    public ResponseEntity<ApiResponse<Room>> getRoomById(
            @Parameter(description = "Room ID", required = true) @PathVariable UUID id) {
        logger.debug("GET /api/v1/rooms/{} - Retrieving room", id);
        Room room = roomService.getRoomById(id);
        return ResponseEntity.ok(ApiResponse.success("Room retrieved successfully", room));
    }

    @PostMapping
    @Operation(summary = "Create room", description = "Creates a new room")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "201", description = "Room created successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Room>> createRoom(@Valid @RequestBody Room room) {
        logger.debug("POST /api/v1/rooms - Creating new room");
        Room createdRoom = roomService.saveRoom(room);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Room created successfully", createdRoom));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update room", description = "Updates an existing room")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Room updated successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Room not found"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "Validation error")
    })
    public ResponseEntity<ApiResponse<Room>> updateRoom(
            @Parameter(description = "Room ID", required = true) @PathVariable UUID id,
            @Valid @RequestBody Room roomDetails) {
        logger.debug("PUT /api/v1/rooms/{} - Updating room", id);
        Room updatedRoom = roomService.updateRoom(id, roomDetails);
        return ResponseEntity.ok(ApiResponse.success("Room updated successfully", updatedRoom));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete room", description = "Deletes a room by ID")
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "Room deleted successfully"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "404", description = "Room not found")
    })
    public ResponseEntity<ApiResponse<Void>> deleteRoom(
            @Parameter(description = "Room ID", required = true) @PathVariable UUID id) {
        logger.debug("DELETE /api/v1/rooms/{} - Deleting room", id);
        roomService.deleteRoom(id);
        return ResponseEntity.ok(ApiResponse.success("Room deleted successfully", null));
    }
}
