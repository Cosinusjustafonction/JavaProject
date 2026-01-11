package com.example.javaproject.config;

import com.example.javaproject.dto.RegisterRequest;
import com.example.javaproject.model.*;
import com.example.javaproject.model.Module; // Explicit import to resolve ambiguity
import com.example.javaproject.repository.*;
import com.example.javaproject.service.AuthService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * Initializes sample data for demonstration purposes.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final AuthService authService;
    private final FiliereRepository filiereRepository;
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final ModuleRepository moduleRepository;
    private final AffectationRepository affectationRepository;
    private final RoomRepository roomRepository;
    private final ScheduleRepository scheduleRepository;

    public DataInitializer(UserRepository userRepository,
                          AuthService authService,
                          FiliereRepository filiereRepository,
                          StudentRepository studentRepository,
                          TeacherRepository teacherRepository,
                          ModuleRepository moduleRepository,
                          AffectationRepository affectationRepository,
                          RoomRepository roomRepository,
                          ScheduleRepository scheduleRepository) {
        this.userRepository = userRepository;
        this.authService = authService;
        this.filiereRepository = filiereRepository;
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.moduleRepository = moduleRepository;
        this.affectationRepository = affectationRepository;
        this.roomRepository = roomRepository;
        this.scheduleRepository = scheduleRepository;
    }

    @Override
    public void run(String... args) throws Exception {
        initializeAdminUser();
        initializeSampleData();
        initializeTestUsers();
    }

    private void initializeAdminUser() {
        if (userRepository.findByUsername("admin").isEmpty()) {
            RegisterRequest admin = new RegisterRequest();
            admin.setUsername("admin");
            admin.setPassword("admin123");
            admin.setEmail("admin@example.com");
            admin.setRole("ADMIN");
            authService.registerUser(admin);
            logger.info("Admin user created: admin / admin123");
        }
    }

    private void initializeSampleData() {
        // Only initialize if no filières exist
        if (filiereRepository.count() > 0) {
            logger.info("Sample data already exists, skipping initialization");
            return;
        }

        logger.info("Initializing sample data...");

        // Create Filières
        Filiere infoFiliere = createFiliere("Informatique", "Computer Science and Software Engineering program");
        Filiere gestionFiliere = createFiliere("Gestion", "Business Administration and Management program");
        Filiere mathFiliere = createFiliere("Mathématiques", "Mathematics and Applied Mathematics program");

        // Create Rooms
        Room amphi1 = createRoom("Amphi A", 200);
        Room salle101 = createRoom("Salle 101", 40);
        Room labInfo = createRoom("Lab Info 1", 30);
        Room salle202 = createRoom("Salle 202", 35);

        // Create Teachers
        Teacher prof1 = createTeacher("Dupont", "Marie", "marie.dupont@univ.edu", "Intelligence Artificielle");
        Teacher prof2 = createTeacher("Martin", "Jean", "jean.martin@univ.edu", "Bases de Données");
        Teacher prof3 = createTeacher("Bernard", "Sophie", "sophie.bernard@univ.edu", "Analyse Financière");
        Teacher prof4 = createTeacher("Petit", "Pierre", "pierre.petit@univ.edu", "Algèbre Linéaire");
        Teacher prof5 = createTeacher("Robert", "Claire", "claire.robert@univ.edu", "Développement Web");

        // Create Modules for Informatique
        // Year 1 modules
        Module javaModule = createModule("Programmation Java", infoFiliere, 1, 1, 60, prof1);
        Module algoModule = createModule("Algorithmes et Structures", infoFiliere, 1, 1, 45, prof1);
        Module dbModule = createModule("Bases de Données", infoFiliere, 1, 2, 45, prof2);
        Module systemModule = createModule("Systèmes d'Exploitation", infoFiliere, 1, 2, 40, null);
        
        // Year 2 modules
        Module webModule = createModule("Développement Web", infoFiliere, 2, 1, 50, prof5);
        Module networksModule = createModule("Réseaux Informatiques", infoFiliere, 2, 1, 45, null);
        Module ooModule = createModule("POO Avancée", infoFiliere, 2, 2, 40, prof1);
        
        // Year 3 modules
        Module aiModule = createModule("Intelligence Artificielle", infoFiliere, 3, 1, 40, prof1);
        Module securityModule = createModule("Sécurité Informatique", infoFiliere, 3, 2, 35, prof2);

        // Create Modules for Gestion
        // Year 1
        Module comptaModule = createModule("Comptabilité Générale", gestionFiliere, 1, 1, 50, prof3);
        Module microModule = createModule("Microéconomie", gestionFiliere, 1, 2, 45, null);
        // Year 2
        Module financeModule = createModule("Finance d'Entreprise", gestionFiliere, 2, 1, 45, prof3);
        Module marketingModule = createModule("Marketing Digital", gestionFiliere, 2, 2, 40, null);

        // Create Modules for Mathématiques
        // Year 1
        Module analyseModule = createModule("Analyse Mathématique", mathFiliere, 1, 1, 60, prof4);
        Module algebraModule = createModule("Algèbre Linéaire", mathFiliere, 1, 2, 50, prof4);
        // Year 2
        Module statsModule = createModule("Statistiques", mathFiliere, 2, 1, 45, null);
        Module probModule = createModule("Probabilités", mathFiliere, 2, 2, 45, prof4);

        // Create Students for Informatique
        createStudent("Ahmed", "Youssef", "ahmed.youssef@etu.edu", infoFiliere, "G1", 1);
        createStudent("Fatima", "Zahra", "fatima.zahra@etu.edu", infoFiliere, "G1", 1);
        createStudent("Karim", "Hassan", "karim.hassan@etu.edu", infoFiliere, "G2", 1);
        createStudent("Salma", "Benali", "salma.benali@etu.edu", infoFiliere, "G1", 2);
        createStudent("Omar", "Tazi", "omar.tazi@etu.edu", infoFiliere, "G2", 2);
        Student student1 = createStudent("Rachid", "Moussaoui", "rachid.m@etu.edu", infoFiliere, "G1", 3);

        // Create Students for Gestion
        createStudent("Nadia", "El Amrani", "nadia.elamrani@etu.edu", gestionFiliere, "A1", 1);
        createStudent("Mehdi", "Fassi", "mehdi.fassi@etu.edu", gestionFiliere, "A1", 1);
        createStudent("Amina", "Berrada", "amina.berrada@etu.edu", gestionFiliere, "A2", 2);

        // Create Students for Mathématiques
        createStudent("Yassine", "Lahlou", "yassine.lahlou@etu.edu", mathFiliere, "M1", 1);
        createStudent("Sara", "Bennani", "sara.bennani@etu.edu", mathFiliere, "M1", 1);

        // Create Affectations (Teacher-Module assignments)
        createAffectation(prof1, javaModule, SessionType.COURS);
        createAffectation(prof1, javaModule, SessionType.TD);
        createAffectation(prof2, dbModule, SessionType.COURS);
        createAffectation(prof2, dbModule, SessionType.TP);
        createAffectation(prof5, webModule, SessionType.COURS);
        createAffectation(prof5, webModule, SessionType.TP);
        createAffectation(prof1, aiModule, SessionType.COURS);
        createAffectation(prof3, comptaModule, SessionType.COURS);
        createAffectation(prof3, financeModule, SessionType.COURS);
        createAffectation(prof4, analyseModule, SessionType.COURS);
        createAffectation(prof4, algebraModule, SessionType.COURS);

        // Create Schedules
        createSchedule(javaModule, prof1, amphi1, "LUNDI", LocalTime.of(8, 30), LocalTime.of(10, 30), SessionType.COURS, "G1");
        createSchedule(javaModule, prof1, labInfo, "MERCREDI", LocalTime.of(14, 0), LocalTime.of(16, 0), SessionType.TP, "G1");
        createSchedule(dbModule, prof2, salle101, "MARDI", LocalTime.of(10, 0), LocalTime.of(12, 0), SessionType.COURS, "G1");
        createSchedule(webModule, prof5, labInfo, "JEUDI", LocalTime.of(8, 30), LocalTime.of(11, 30), SessionType.TP, "G1");
        createSchedule(comptaModule, prof3, salle202, "LUNDI", LocalTime.of(14, 0), LocalTime.of(16, 0), SessionType.COURS, "A1");
        createSchedule(analyseModule, prof4, amphi1, "VENDREDI", LocalTime.of(8, 30), LocalTime.of(10, 30), SessionType.COURS, "M1");

        logger.info("Sample data initialized successfully!");
        logger.info("Demo student ID: {}", student1.getId());
        logger.info("Demo teacher ID: {}", prof1.getId());
    }

    private void initializeTestUsers() {
        // Create student user account
        if (userRepository.findByEmail("ahmed.youssef@etu.edu").isEmpty()) {
            RegisterRequest studentUser = new RegisterRequest();
            studentUser.setUsername("ahmed.youssef");
            studentUser.setPassword("student123");
            studentUser.setEmail("ahmed.youssef@etu.edu");
            studentUser.setRole("ETUDIANT");
            try {
                authService.registerUser(studentUser);
                logger.info("Student user created: ahmed.youssef@etu.edu / student123");
            } catch (Exception e) {
                logger.warn("Failed to create student user: {}", e.getMessage());
            }
        }

        // Create teacher user account
        if (userRepository.findByEmail("marie.dupont@univ.edu").isEmpty()) {
            RegisterRequest teacherUser = new RegisterRequest();
            teacherUser.setUsername("marie.dupont");
            teacherUser.setPassword("teacher123");
            teacherUser.setEmail("marie.dupont@univ.edu");
            teacherUser.setRole("ENSEIGNANT");
            try {
                authService.registerUser(teacherUser);
                logger.info("Teacher user created: marie.dupont@univ.edu / teacher123");
            } catch (Exception e) {
                logger.warn("Failed to create teacher user: {}", e.getMessage());
            }
        }
    }

    private Filiere createFiliere(String nom, String description) {
        Filiere filiere = new Filiere();
        filiere.setNom(nom);
        filiere.setDescription(description);
        filiere.setDateCreation(LocalDateTime.now());
        filiere.setIsActive(true);
        return filiereRepository.save(filiere);
    }

    private Room createRoom(String nom, int capacite) {
        Room room = new Room();
        room.setNomSalle(nom);
        room.setCapacite(capacite);
        room.setDisponibilites(true);
        return roomRepository.save(room);
    }

    private Teacher createTeacher(String nom, String prenom, String email, String specialite) {
        Teacher teacher = new Teacher();
        teacher.setNom(nom);
        teacher.setPrenom(prenom);
        teacher.setEmail(email);
        teacher.setSpecialite(specialite);
        teacher.setStatusEmploi(EmploymentStatus.ACTIF);
        teacher.setDateEmbauche(LocalDateTime.now().minusYears(2));
        return teacherRepository.save(teacher);
    }

    private Module createModule(String nom, Filiere filiere, int niveau, int semestre, int volumeHoraire, Teacher responsable) {
        Module module = new Module();
        module.setNom(nom);
        module.setFiliere(filiere);
        module.setNiveau(niveau);
        module.setSemestre(semestre);
        module.setVolumeHoraire(volumeHoraire);
        module.setStatut(ModuleStatus.ACTIF);
        module.setDateCreation(LocalDateTime.now());
        module.setEnseignantResponsable(responsable);
        return moduleRepository.save(module);
    }

    private Student createStudent(String prenom, String nom, String email, Filiere filiere, String groupe, int niveau) {
        Student student = new Student();
        student.setPrenom(prenom);
        student.setNom(nom);
        student.setEmail(email);
        student.setFiliere(filiere);
        student.setGroupe(groupe);
        student.setNiveau(niveau);
        student.setStatut(StudentStatus.ACTIF);
        student.setDateInscription(LocalDateTime.now().minusMonths(niveau * 6L));
        return studentRepository.save(student);
    }

    private Affectation createAffectation(Teacher teacher, Module module, SessionType typeSeance) {
        Affectation affectation = new Affectation();
        affectation.setEnseignant(teacher);
        affectation.setModule(module);
        affectation.setTypeSeance(typeSeance);
        affectation.setDateAffectation(LocalDateTime.now());
        affectation.setAnneeAcademique("2025-2026");
        return affectationRepository.save(affectation);
    }

    private Schedule createSchedule(Module module, Teacher teacher, Room room, 
                                    String jour, LocalTime debut, LocalTime fin, 
                                    SessionType type, String groupe) {
        Schedule schedule = new Schedule();
        schedule.setModule(module);
        schedule.setEnseignant(teacher);
        schedule.setSalle(room);
        schedule.setJourSemaine(jour);
        schedule.setHeureDebut(debut);
        schedule.setHeureFin(fin);
        schedule.setTypeSeance(type);
        schedule.setGroupeId(groupe);
        return scheduleRepository.save(schedule);
    }
}
