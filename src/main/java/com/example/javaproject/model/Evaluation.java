package com.example.javaproject.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "evaluations")
public class Evaluation {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "etudiant_id")
    private Student etudiant;

    @ManyToOne
    @JoinColumn(name = "module_id")
    private Module module;

    @Column(name = "note_tp")
    private BigDecimal noteTp;

    @Column(name = "note_ds")
    private BigDecimal noteDs;

    @Column(name = "note_projet")
    private BigDecimal noteProjet;

    private BigDecimal participation;

    @Column(name = "note_finale")
    private BigDecimal noteFinale;

    private String remarques;

    @Column(name = "date_evaluation")
    private LocalDateTime dateEvaluation;

    public Evaluation() {}

    @PrePersist
    @PreUpdate
    protected void onSave() {
        calculateFinalNote();
        if (dateEvaluation == null) {
            dateEvaluation = LocalDateTime.now();
        }
    }

    private void calculateFinalNote() {
        BigDecimal total = BigDecimal.ZERO;
        int count = 0;
        if (noteTp != null) { total = total.add(noteTp); count++; }
        if (noteDs != null) { total = total.add(noteDs); count++; }
        if (noteProjet != null) { total = total.add(noteProjet); count++; }
        if (participation != null) { total = total.add(participation); count++; }
        
        if (count > 0) {
            noteFinale = total.divide(new BigDecimal(count), 2, RoundingMode.HALF_UP);
        }
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public Student getEtudiant() { return etudiant; }
    public void setEtudiant(Student etudiant) { this.etudiant = etudiant; }
    public Module getModule() { return module; }
    public void setModule(Module module) { this.module = module; }
    public BigDecimal getNoteTp() { return noteTp; }
    public void setNoteTp(BigDecimal noteTp) { this.noteTp = noteTp; }
    public BigDecimal getNoteDs() { return noteDs; }
    public void setNoteDs(BigDecimal noteDs) { this.noteDs = noteDs; }
    public BigDecimal getNoteProjet() { return noteProjet; }
    public void setNoteProjet(BigDecimal noteProjet) { this.noteProjet = noteProjet; }
    public BigDecimal getParticipation() { return participation; }
    public void setParticipation(BigDecimal participation) { this.participation = participation; }
    public BigDecimal getNoteFinale() { return noteFinale; }
    public void setNoteFinale(BigDecimal noteFinale) { this.noteFinale = noteFinale; }
    public String getRemarques() { return remarques; }
    public void setRemarques(String remarques) { this.remarques = remarques; }
    public LocalDateTime getDateEvaluation() { return dateEvaluation; }
    public void setDateEvaluation(LocalDateTime dateEvaluation) { this.dateEvaluation = dateEvaluation; }
}
