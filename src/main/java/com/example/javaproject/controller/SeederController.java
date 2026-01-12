package com.example.javaproject.controller;

import com.example.javaproject.model.*;
import com.example.javaproject.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.WeekFields;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/v1/seed")
public class SeederController {
    private static final Logger logger = LoggerFactory.getLogger(SeederController.class);

    @Autowired
    private FiliereRepository filiereRepository;

    @Autowired
    private com.example.javaproject.repository.ModuleRepository moduleRepository;

    @Autowired
    private TeacherRepository teacherRepository;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private RoomRepository roomRepository;

    @Autowired
    private ScheduleRepository scheduleRepository;

    @PostMapping("/create-past-schedules")
    public ResponseEntity<String> createPastSchedules() {
        try {
            logger.info("Creating past schedules for testing...");

            // Get existing data or create if needed
            List<Teacher> teachers = teacherRepository.findAll();
            List<Room> rooms = roomRepository.findAll();
            List<com.example.javaproject.model.Module> modules = moduleRepository.findAll();

            if (teachers.isEmpty() || rooms.isEmpty() || modules.isEmpty()) {
                return ResponseEntity.status(400).body("Please run /seed/database first to create base data");
            }

            Teacher teacher = teachers.get(0);
            Room room = rooms.get(0);
            com.example.javaproject.model.Module module = modules.get(0);

            // Create past schedules (last week)
            LocalDate lastWeek = LocalDate.now().minusWeeks(1);
            WeekFields weekFields = WeekFields.of(Locale.getDefault());
            int weekNumber = lastWeek.get(weekFields.weekOfYear());

            // Schedule 1: Monday last week at 9am
            Schedule schedule1 = new Schedule();
            schedule1.setModule(module);
            schedule1.setEnseignant(teacher);
            schedule1.setGroupeId("G1");
            schedule1.setSalle(room);
            schedule1.setJourSemaine(lastWeek.toString());  // YYYY-MM-DD format
            schedule1.setHeureDebut(LocalTime.of(9, 0));
            schedule1.setHeureFin(LocalTime.of(11, 0));
            schedule1.setTypeSeance(SessionType.COURS);
            schedule1.setSemaine(weekNumber);
            schedule1.setAnneeAcademique(2026);
            scheduleRepository.save(schedule1);
            logger.info("Created schedule for {}", lastWeek);

            // Schedule 2: Wednesday last week at 2pm
            Schedule schedule2 = new Schedule();
            schedule2.setModule(module);
            schedule2.setEnseignant(teacher);
            schedule2.setGroupeId("G1");
            schedule2.setSalle(room);
            schedule2.setJourSemaine(lastWeek.plusDays(2).toString());  // YYYY-MM-DD format
            schedule2.setHeureDebut(LocalTime.of(14, 0));
            schedule2.setHeureFin(LocalTime.of(16, 0));
            schedule2.setTypeSeance(SessionType.TD);
            schedule2.setSemaine(weekNumber);
            schedule2.setAnneeAcademique(2026);
            scheduleRepository.save(schedule2);
            logger.info("Created schedule for {}", lastWeek.plusDays(2));

            return ResponseEntity.ok("✅ Past schedules created successfully! Dates: " + lastWeek + " and " + lastWeek.plusDays(2));
        } catch (Exception e) {
            logger.error("Error creating past schedules", e);
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    @PostMapping("/database")
    public ResponseEntity<String> seedDatabase() {
        try {
            logger.info("Starting manual database seeding...");

            // Check if already seeded
            if (filiereRepository.count() > 0) {
                logger.info("Database already seeded");
                return ResponseEntity.ok("Database already contains data");
            }

            logger.info("Creating filière: Informatique");
            // Create Filière
            Filiere filiere = new Filiere();
            filiere.setNom("Informatique");
            filiere = filiereRepository.save(filiere);
            logger.info("Created filière: {}", filiere.getNom());

            // Create Modules
            com.example.javaproject.model.Module module1 = new com.example.javaproject.model.Module();
            module1.setNom("Java Advanced");
            module1.setFiliere(filiere);
            module1.setNiveau(2);
            module1 = moduleRepository.save(module1);

            com.example.javaproject.model.Module module2 = new com.example.javaproject.model.Module();
            module2.setNom("Database Design");
            module2.setFiliere(filiere);
            module2.setNiveau(2);
            module2 = moduleRepository.save(module2);

            logger.info("Created {} modules", 2);

            // Create Teachers
            Teacher teacher1 = new Teacher();
            teacher1.setNom("Dupont");
            teacher1.setPrenom("Jean");
            teacher1.setEmail("jean.dupont@university.edu");
            teacher1.setSpecialite("Programming");
            teacher1 = teacherRepository.save(teacher1);

            logger.info("Created teacher: {}", teacher1.getPrenom() + " " + teacher1.getNom());

            // Create Room
            Room room = new Room();
            room.setNomSalle("A101");
            room.setCapacite(30);
            room = roomRepository.save(room);

            // Create Students
            String[] firstNames = {"Alice", "Bob", "Charlie", "Diana", "Eve", "Frank", "Grace", "Henry"};
            String[] lastNames = {"Johnson", "Smith", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis"};
            
            for (int i = 0; i < firstNames.length; i++) {
                Student student = new Student();
                student.setNom(lastNames[i]);
                student.setPrenom(firstNames[i]);
                student.setEmail(firstNames[i].toLowerCase() + "." + lastNames[i].toLowerCase() + "@student.edu");
                student.setFiliere(filiere);
                student.setGroupe("G1");
                student.setNiveau(2);
                student.setStatut(StudentStatus.ACTIF);
                studentRepository.save(student);
            }
            logger.info("Created {} students", firstNames.length);

            logger.info("Base data seeded successfully!");
            
            return ResponseEntity.ok("✅ Base data seeded successfully! Now run POST /api/v1/seed/create-past-schedules to create test schedules.");
        } catch (Exception e) {
            logger.error("Error seeding database", e);
            return ResponseEntity.status(500).body("Error seeding database: " + e.getMessage());
        }
    }
}
