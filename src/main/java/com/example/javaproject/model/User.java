package com.example.javaproject.model;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String motDePasse;

    @Enumerated(EnumType.STRING)
    private UserRole role;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "profil", columnDefinition = "jsonb")
    private String profil;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

    @Column(name = "dernier_login")
    private LocalDateTime dernierLogin;

    @Column(name = "is_actif")
    private Boolean isActif;

    public User() {}

    public User(UUID id, String username, String email, String motDePasse, UserRole role, String profil, Boolean isActif) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.motDePasse = motDePasse;
        this.role = role;
        this.profil = profil;
        this.isActif = isActif;
    }

    public static UserBuilder builder() {
        return new UserBuilder();
    }

    @PrePersist
    protected void onCreate() {
        dateCreation = LocalDateTime.now();
        if (isActif == null) isActif = true;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getMotDePasse() { return motDePasse; }
    public void setMotDePasse(String motDePasse) { this.motDePasse = motDePasse; }
    public UserRole getRole() { return role; }
    public void setRole(UserRole role) { this.role = role; }
    public String getProfil() { return profil; }
    public void setProfil(String profil) { this.profil = profil; }
    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }
    public LocalDateTime getDernierLogin() { return dernierLogin; }
    public void setDernierLogin(LocalDateTime dernierLogin) { this.dernierLogin = dernierLogin; }
    public Boolean getIsActif() { return isActif; }
    public void setIsActif(Boolean isActif) { this.isActif = isActif; }

    public static class UserBuilder {
        private UUID id;
        private String username;
        private String email;
        private String motDePasse;
        private UserRole role;
        private String profil;
        private Boolean isActif;

        public UserBuilder id(UUID id) { this.id = id; return this; }
        public UserBuilder username(String username) { this.username = username; return this; }
        public UserBuilder email(String email) { this.email = email; return this; }
        public UserBuilder motDePasse(String motDePasse) { this.motDePasse = motDePasse; return this; }
        public UserBuilder role(UserRole role) { this.role = role; return this; }
        public UserBuilder profil(String profil) { this.profil = profil; return this; }
        public UserBuilder isActif(Boolean isActif) { this.isActif = isActif; return this; }
        public User build() { return new User(id, username, email, motDePasse, role, profil, isActif); }
    }
}
