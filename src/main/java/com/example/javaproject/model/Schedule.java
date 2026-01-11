package com.example.javaproject.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "schedules")
public class Schedule {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "filiere", "enseignantResponsable"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "module_id")
    private Module module;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "modulesResponsable"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "enseignant_id")
    private Teacher enseignant;

    @Column(name = "groupe_id")
    private String groupeId;

    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "salle_id")
    private Room salle;

    @Column(name = "jour_semaine")
    private String jourSemaine;

    @Column(name = "heure_debut")
    private LocalTime heureDebut;

    @Column(name = "heure_fin")
    private LocalTime heureFin;

    @Enumerated(EnumType.STRING)
    @Column(name = "type_seance")
    private SessionType typeSeance;

    private Integer semaine;

    @Column(name = "annee_academique")
    private Integer anneeAcademique;

    public Schedule() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public Module getModule() { return module; }
    public void setModule(Module module) { this.module = module; }
    public Teacher getEnseignant() { return enseignant; }
    public void setEnseignant(Teacher enseignant) { this.enseignant = enseignant; }
    public String getGroupeId() { return groupeId; }
    public void setGroupeId(String groupeId) { this.groupeId = groupeId; }
    public Room getSalle() { return salle; }
    public void setSalle(Room salle) { this.salle = salle; }
    public String getJourSemaine() { return jourSemaine; }
    public void setJourSemaine(String jourSemaine) { this.jourSemaine = jourSemaine; }
    public LocalTime getHeureDebut() { return heureDebut; }
    public void setHeureDebut(LocalTime heureDebut) { this.heureDebut = heureDebut; }
    public LocalTime getHeureFin() { return heureFin; }
    public void setHeureFin(LocalTime heureFin) { this.heureFin = heureFin; }
    public SessionType getTypeSeance() { return typeSeance; }
    public void setTypeSeance(SessionType typeSeance) { this.typeSeance = typeSeance; }
    public Integer getSemaine() { return semaine; }
    public void setSemaine(Integer semaine) { this.semaine = semaine; }
    public Integer getAnneeAcademique() { return anneeAcademique; }
    public void setAnneeAcademique(Integer anneeAcademique) { this.anneeAcademique = anneeAcademique; }
}
