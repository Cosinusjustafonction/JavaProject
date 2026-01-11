package com.example.javaproject.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "affectations")
public class Affectation {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "modulesResponsable"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "enseignant_id")
    private Teacher enseignant;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "filiere", "enseignantResponsable"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "module_id")
    private Module module;

    @Column(name = "groupe_id")
    private String groupeId;

    private Integer semestre;

    @Column(name = "annee_academique")
    private String anneeAcademique;

    @Column(name = "heures_assignees")
    private Integer heuresAssignees;

    @Enumerated(EnumType.STRING)
    @Column(name = "type_seance")
    private SessionType typeSeance;

    @Column(name = "date_affectation")
    private LocalDateTime dateAffectation;

    public Affectation() {}

    @PrePersist
    protected void onCreate() {
        dateAffectation = LocalDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public Teacher getEnseignant() { return enseignant; }
    public void setEnseignant(Teacher enseignant) { this.enseignant = enseignant; }
    public Module getModule() { return module; }
    public void setModule(Module module) { this.module = module; }
    public String getGroupeId() { return groupeId; }
    public void setGroupeId(String groupeId) { this.groupeId = groupeId; }
    public Integer getSemestre() { return semestre; }
    public void setSemestre(Integer semestre) { this.semestre = semestre; }
    public String getAnneeAcademique() { return anneeAcademique; }
    public void setAnneeAcademique(String anneeAcademique) { this.anneeAcademique = anneeAcademique; }
    public SessionType getTypeSeance() { return typeSeance; }
    public void setTypeSeance(SessionType typeSeance) { this.typeSeance = typeSeance; }
    public Integer getHeuresAssignees() { return heuresAssignees; }
    public void setHeuresAssignees(Integer heuresAssignees) { this.heuresAssignees = heuresAssignees; }
    public LocalDateTime getDateAffectation() { return dateAffectation; }
    public void setDateAffectation(LocalDateTime dateAffectation) { this.dateAffectation = dateAffectation; }
}
