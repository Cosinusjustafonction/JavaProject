package com.example.javaproject.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "modules")
public class Module {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false)
    private String nom;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "students", "modules"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "filiere_id")
    private Filiere filiere;
    
    private Integer niveau = 1; // Year level (1st year, 2nd year, etc.)
    
    private Integer semestre; // Semester within the year (1 or 2)

    @Column(name = "volume_horaire")
    private Integer volumeHoraire;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "competences_requises", columnDefinition = "jsonb")
    private String competencesRequises;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "modulesResponsable"})
    @ManyToOne
    @JoinColumn(name = "enseignant_responsable_id")
    private Teacher enseignantResponsable;

    @Column(name = "date_creation")
    private LocalDateTime dateCreation;

    @Enumerated(EnumType.STRING)
    private ModuleStatus statut;

    public Module() {}

    @PrePersist
    protected void onCreate() {
        dateCreation = LocalDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public Filiere getFiliere() { return filiere; }
    public void setFiliere(Filiere filiere) { this.filiere = filiere; }
    public Integer getNiveau() { return niveau; }
    public void setNiveau(Integer niveau) { this.niveau = niveau; }
    public Integer getSemestre() { return semestre; }
    public void setSemestre(Integer semestre) { this.semestre = semestre; }
    public Integer getVolumeHoraire() { return volumeHoraire; }
    public void setVolumeHoraire(Integer volumeHoraire) { this.volumeHoraire = volumeHoraire; }
    public String getCompetencesRequises() { return competencesRequises; }
    public void setCompetencesRequises(String competencesRequises) { this.competencesRequises = competencesRequises; }
    public Teacher getEnseignantResponsable() { return enseignantResponsable; }
    public void setEnseignantResponsable(Teacher enseignantResponsable) { this.enseignantResponsable = enseignantResponsable; }
    public LocalDateTime getDateCreation() { return dateCreation; }
    public void setDateCreation(LocalDateTime dateCreation) { this.dateCreation = dateCreation; }
    public ModuleStatus getStatut() { return statut; }
    public void setStatut(ModuleStatus statut) { this.statut = statut; }
}
