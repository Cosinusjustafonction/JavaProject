package com.example.javaproject.config;

import com.example.javaproject.model.*;
import com.example.javaproject.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.WeekFields;
import java.util.Locale;

@Configuration
@Profile("dev")
public class DataSeeder {
    private static final Logger logger = LoggerFactory.getLogger(DataSeeder.class);

    @Bean
    public CommandLineRunner seedDatabase(
            FiliereRepository filiereRepository,
            com.example.javaproject.repository.ModuleRepository moduleRepository,
            TeacherRepository teacherRepository,
            StudentRepository studentRepository,
            RoomRepository roomRepository,
            ScheduleRepository scheduleRepository) {
        return args -> {
            logger.info("Seeding database with test data...");

            // Check if data already exists
            if (filiereRepository.count() > 0) {
                logger.info("Database already seeded, skipping...");
                return;
            }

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

            // Create past schedules (last week)
            LocalDate lastWeek = LocalDate.now().minusWeeks(1);
            WeekFields weekFields = WeekFields.of(Locale.getDefault());
            int weekNumber = lastWeek.get(weekFields.weekOfYear());
            
            // Schedule 1: Monday 9am - Java Advanced
            Schedule schedule1 = new Schedule();
            schedule1.setModule(module1);
            schedule1.setEnseignant(teacher1);
            schedule1.setGroupeId("G1");
            schedule1.setSalle(room);
            schedule1.setJourSemaine(lastWeek.toString());
            schedule1.setHeureDebut(LocalTime.of(9, 0));
            schedule1.setHeureFin(LocalTime.of(11, 0));
            schedule1.setTypeSeance(SessionType.COURS);
            schedule1.setSemaine(weekNumber);
            schedule1.setAnneeAcademique(2025);
            scheduleRepository.save(schedule1);

            // Schedule 2: Wednesday 14pm - Database Design
            Schedule schedule2 = new Schedule();
            schedule2.setModule(module2);
            schedule2.setEnseignant(teacher1);
            schedule2.setGroupeId("G1");
            schedule2.setSalle(room);
            schedule2.setJourSemaine(lastWeek.plusDays(2).toString());
            schedule2.setHeureDebut(LocalTime.of(14, 0));
            schedule2.setHeureFin(LocalTime.of(16, 0));
            schedule2.setTypeSeance(SessionType.TD);
            schedule2.setSemaine(weekNumber);
            schedule2.setAnneeAcademique(2025);
            scheduleRepository.save(schedule2);

            logger.info("Created past schedules for testing absence marking");
            logger.info("Database seeded successfully!");
        };
    }
}
