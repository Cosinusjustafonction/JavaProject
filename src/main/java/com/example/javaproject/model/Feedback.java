package com.example.javaproject.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "feedbacks")
public class Feedback {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "etudiant_id")
    private Student etudiant;

    @Column(name = "feedback_text", columnDefinition = "TEXT")
    private String feedbackText;

    @Column(name = "date_feedback")
    private LocalDateTime dateFeedback;

    public Feedback() {}

    @PrePersist
    protected void onCreate() {
        dateFeedback = LocalDateTime.now();
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public Student getEtudiant() { return etudiant; }
    public void setEtudiant(Student etudiant) { this.etudiant = etudiant; }
    public String getFeedbackText() { return feedbackText; }
    public void setFeedbackText(String feedbackText) { this.feedbackText = feedbackText; }
    public LocalDateTime getDateFeedback() { return dateFeedback; }
    public void setDateFeedback(LocalDateTime dateFeedback) { this.dateFeedback = dateFeedback; }
}
