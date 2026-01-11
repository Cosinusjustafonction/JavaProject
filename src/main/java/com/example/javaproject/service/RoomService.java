package com.example.javaproject.service;

import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.model.Room;
import com.example.javaproject.repository.RoomRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

/**
 * Service for room management operations.
 */
@Service
public class RoomService {
    
    private static final Logger logger = LoggerFactory.getLogger(RoomService.class);
    
    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    /**
     * Retrieves all rooms.
     *
     * @return list of all rooms
     */
    @Transactional(readOnly = true)
    public List<Room> getAllRooms() {
        logger.debug("Retrieving all rooms");
        List<Room> rooms = roomRepository.findAll();
        logger.info("Retrieved {} rooms", rooms.size());
        return rooms;
    }

    /**
     * Retrieves a room by ID.
     *
     * @param id the room ID
     * @return the room
     * @throws ResourceNotFoundException if room not found
     */
    @Transactional(readOnly = true)
    public Room getRoomById(UUID id) {
        logger.debug("Retrieving room with ID: {}", id);
        return roomRepository.findById(id)
                .orElseThrow(() -> {
                    logger.warn("Room not found with ID: {}", id);
                    return new ResourceNotFoundException("Room", "id", id);
                });
    }

    /**
     * Creates a new room.
     *
     * @param room the room to create
     * @return the created room
     */
    @Transactional
    public Room saveRoom(Room room) {
        logger.debug("Creating new room: {}", room.getNomSalle());
        Room savedRoom = roomRepository.save(room);
        logger.info("Room created successfully with ID: {}", savedRoom.getId());
        return savedRoom;
    }

    /**
     * Updates an existing room.
     *
     * @param id the room ID
     * @param roomDetails the updated room details
     * @return the updated room
     * @throws ResourceNotFoundException if room not found
     */
    @Transactional
    public Room updateRoom(UUID id, Room roomDetails) {
        logger.debug("Updating room with ID: {}", id);
        Room room = getRoomById(id);
        
        room.setNomSalle(roomDetails.getNomSalle());
        room.setCapacite(roomDetails.getCapacite());
        room.setEquipements(roomDetails.getEquipements());
        room.setDisponibilites(roomDetails.getDisponibilites());
        
        Room updatedRoom = roomRepository.save(room);
        logger.info("Room updated successfully with ID: {}", updatedRoom.getId());
        return updatedRoom;
    }

    /**
     * Deletes a room by ID.
     *
     * @param id the room ID
     * @throws ResourceNotFoundException if room not found
     */
    @Transactional
    public void deleteRoom(UUID id) {
        logger.debug("Deleting room with ID: {}", id);
        if (!roomRepository.existsById(id)) {
            logger.warn("Attempted to delete non-existent room with ID: {}", id);
            throw new ResourceNotFoundException("Room", "id", id);
        }
        roomRepository.deleteById(id);
        logger.info("Room deleted successfully with ID: {}", id);
    }
}
