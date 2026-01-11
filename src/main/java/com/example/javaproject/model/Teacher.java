package com.example.javaproject.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDateTime;
import java.util.UUID;
import java.util.List;

@Entity
@Table(name = "teachers")
public class Teacher {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false)
    private String prenom;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String specialite;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "competences", columnDefinition = "jsonb")
    private String competences;

    @Column(name = "charge_horaire")
    private Integer chargeHoraire = 0;

    @Column(name = "date_embauche")
    private LocalDateTime dateEmbauche;

    @Enumerated(EnumType.STRING)
    @Column(name = "status_emploi")
    private EmploymentStatus statusEmploi;

    @JsonIgnore
    @OneToMany(mappedBy = "enseignantResponsable")
    private List<Module> modulesResponsable;

    public Teacher() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getPrenom() { return prenom; }
    public void setPrenom(String prenom) { this.prenom = prenom; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getSpecialite() { return specialite; }
    public void setSpecialite(String specialite) { this.specialite = specialite; }
    public String getCompetences() { return competences; }
    public void setCompetences(String competences) { this.competences = competences; }
    public Integer getChargeHoraire() { return chargeHoraire; }
    public void setChargeHoraire(Integer chargeHoraire) { this.chargeHoraire = chargeHoraire; }
    public LocalDateTime getDateEmbauche() { return dateEmbauche; }
    public void setDateEmbauche(LocalDateTime dateEmbauche) { this.dateEmbauche = dateEmbauche; }
    public EmploymentStatus getStatusEmploi() { return statusEmploi; }
    public void setStatusEmploi(EmploymentStatus statusEmploi) { this.statusEmploi = statusEmploi; }
    public List<Module> getModulesResponsable() { return modulesResponsable; }
    public void setModulesResponsable(List<Module> modulesResponsable) { this.modulesResponsable = modulesResponsable; }
}
