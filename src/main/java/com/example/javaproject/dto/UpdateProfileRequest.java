package com.example.javaproject.dto;

import jakarta.validation.constraints.Email;

/**
 * DTO for profile update requests.
 */
public class UpdateProfileRequest {
    
    private String nom;
    private String prenom;
    
    @Email(message = "Invalid email format")
    private String email;
    
    private String competencesEventuelles; // JSON string for student skills
    private String specialite; // For teachers
    private String competences; // JSON string for teacher competencies

    public UpdateProfileRequest() {}

    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }

    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getCompetencesEventuelles() { return competencesEventuelles; }
    public void setCompetencesEventuelles(String competencesEventuelles) { this.competencesEventuelles = competencesEventuelles; }

    public String getSpecialite() { return specialite; }
    public void setSpecialite(String specialite) { this.specialite = specialite; }

    public String getCompetences() { return competences; }
    public void setCompetences(String competences) { this.competences = competences; }
}
