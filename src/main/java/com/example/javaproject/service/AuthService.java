package com.example.javaproject.service;

import com.example.javaproject.dto.ChangePasswordRequest;
import com.example.javaproject.dto.JwtAuthenticationResponse;
import com.example.javaproject.dto.LoginRequest;
import com.example.javaproject.dto.RegisterRequest;
import com.example.javaproject.dto.UpdateProfileRequest;
import com.example.javaproject.exception.BusinessException;
import com.example.javaproject.exception.ResourceAlreadyExistsException;
import com.example.javaproject.exception.ResourceNotFoundException;
import com.example.javaproject.exception.ValidationException;
import com.example.javaproject.model.Student;
import com.example.javaproject.model.Teacher;
import com.example.javaproject.model.User;
import com.example.javaproject.model.UserRole;
import com.example.javaproject.repository.StudentRepository;
import com.example.javaproject.repository.TeacherRepository;
import com.example.javaproject.repository.UserRepository;
import com.example.javaproject.security.JwtTokenProvider;

import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Service for authentication and authorization operations.
 */
@Service
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(AuthenticationManager authenticationManager,
                      UserRepository userRepository,
                      StudentRepository studentRepository,
                      TeacherRepository teacherRepository,
                      PasswordEncoder passwordEncoder,
                      JwtTokenProvider tokenProvider) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    /**
     * Authenticates a user and returns a JWT authentication response with role and entity IDs.
     *
     * @param loginRequest the login request containing username/email and password
     * @return JWT authentication response
     */
    public JwtAuthenticationResponse authenticateUser(LoginRequest loginRequest) {
        logger.debug("Attempting to authenticate user: {}", loginRequest.getUsernameOrEmail());
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getUsernameOrEmail(),
                            loginRequest.getPassword()
                    )
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String token = tokenProvider.generateToken(authentication);
            
            // Get user to find role and entity IDs
            User user = userRepository.findByUsername(loginRequest.getUsernameOrEmail())
                    .orElseGet(() -> userRepository.findByEmail(loginRequest.getUsernameOrEmail())
                            .orElseThrow(() -> {
                                logger.error("User not found after authentication: {}", loginRequest.getUsernameOrEmail());
                                return new RuntimeException("User not found");
                            }));
            
            String role = user.getRole().name();
            java.util.UUID studentId = null;
            java.util.UUID teacherId = null;
            
            // Find student or teacher entity by email
            if (user.getRole() == UserRole.ETUDIANT) {
                java.util.Optional<Student> studentOpt = studentRepository.findByEmail(user.getEmail());
                if (studentOpt.isPresent()) {
                    studentId = studentOpt.get().getId();
                }
            } else if (user.getRole() == UserRole.ENSEIGNANT) {
                java.util.Optional<Teacher> teacherOpt = teacherRepository.findByEmail(user.getEmail());
                if (teacherOpt.isPresent()) {
                    teacherId = teacherOpt.get().getId();
                }
            }
            
            logger.info("User authenticated successfully: {} with role: {}", loginRequest.getUsernameOrEmail(), role);
            return new JwtAuthenticationResponse(token, role, user.getUsername(), user.getId(), studentId, teacherId);
        } catch (Exception e) {
            logger.error("Authentication failed for user: {}", loginRequest.getUsernameOrEmail(), e);
            throw e;
        }
    }

    /**
     * Registers a new user in the system.
     *
     * @param registerRequest the registration request containing user details
     * @return the created user
     * @throws ResourceAlreadyExistsException if username or email already exists
     * @throws ValidationException if role is invalid
     */
    @Transactional
    public User registerUser(RegisterRequest registerRequest) {
        logger.debug("Attempting to register new user: {}", registerRequest.getUsername());
        
        // Check if username already exists
        if (userRepository.findByUsername(registerRequest.getUsername()).isPresent()) {
            logger.warn("Registration failed: Username already exists - {}", registerRequest.getUsername());
            throw new ResourceAlreadyExistsException("User", "username", registerRequest.getUsername());
        }

        // Check if email already exists
        if (userRepository.findByEmail(registerRequest.getEmail()).isPresent()) {
            logger.warn("Registration failed: Email already exists - {}", registerRequest.getEmail());
            throw new ResourceAlreadyExistsException("User", "email", registerRequest.getEmail());
        }

        // Validate and parse role
        UserRole role;
        try {
            role = UserRole.valueOf(registerRequest.getRole().toUpperCase());
        } catch (IllegalArgumentException e) {
            logger.warn("Registration failed: Invalid role - {}", registerRequest.getRole());
            throw new ValidationException("Invalid role: " + registerRequest.getRole());
        }

        User user = User.builder()
                .username(registerRequest.getUsername())
                .email(registerRequest.getEmail())
                .motDePasse(passwordEncoder.encode(registerRequest.getPassword()))
                .role(role)
                .isActif(true)
                .build();

        User savedUser = userRepository.save(user);
        logger.info("User registered successfully: {}", savedUser.getUsername());
        return savedUser;
    }

    /**
     * Changes a user's password.
     */
    @Transactional
    public void changePassword(UUID userId, ChangePasswordRequest request) {
        logger.debug("Changing password for user: {}", userId);
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));
        
        // Verify current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getMotDePasse())) {
            throw new BusinessException("Current password is incorrect");
        }
        
        // Verify new password matches confirmation
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            throw new ValidationException("New password and confirmation do not match");
        }
        
        // Update password
        user.setMotDePasse(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
        
        logger.info("Password changed successfully for user: {}", userId);
    }

    /**
     * Updates a student's profile.
     */
    @Transactional
    public void updateStudentProfile(UUID studentId, UpdateProfileRequest request) {
        logger.debug("Updating profile for student: {}", studentId);
        
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student", "id", studentId));
        
        if (request.getNom() != null && !request.getNom().isBlank()) {
            student.setNom(request.getNom());
        }
        if (request.getPrenom() != null && !request.getPrenom().isBlank()) {
            student.setPrenom(request.getPrenom());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            // Check if email is already used by another student
            studentRepository.findByEmail(request.getEmail())
                    .filter(s -> !s.getId().equals(studentId))
                    .ifPresent(s -> {
                        throw new ResourceAlreadyExistsException("Student", "email", request.getEmail());
                    });
            student.setEmail(request.getEmail());
        }
        if (request.getCompetencesEventuelles() != null) {
            student.setCompetencesEventuelles(request.getCompetencesEventuelles());
        }
        
        studentRepository.save(student);
        logger.info("Profile updated successfully for student: {}", studentId);
    }

    /**
     * Updates a teacher's profile.
     */
    @Transactional
    public void updateTeacherProfile(UUID teacherId, UpdateProfileRequest request) {
        logger.debug("Updating profile for teacher: {}", teacherId);
        
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", teacherId));
        
        if (request.getNom() != null && !request.getNom().isBlank()) {
            teacher.setNom(request.getNom());
        }
        if (request.getPrenom() != null && !request.getPrenom().isBlank()) {
            teacher.setPrenom(request.getPrenom());
        }
        if (request.getEmail() != null && !request.getEmail().isBlank()) {
            // Check if email is already used by another teacher
            teacherRepository.findByEmail(request.getEmail())
                    .filter(t -> !t.getId().equals(teacherId))
                    .ifPresent(t -> {
                        throw new ResourceAlreadyExistsException("Teacher", "email", request.getEmail());
                    });
            teacher.setEmail(request.getEmail());
        }
        if (request.getSpecialite() != null) {
            teacher.setSpecialite(request.getSpecialite());
        }
        if (request.getCompetences() != null) {
            teacher.setCompetences(request.getCompetences());
        }
        
        teacherRepository.save(teacher);
        logger.info("Profile updated successfully for teacher: {}", teacherId);
    }
}
