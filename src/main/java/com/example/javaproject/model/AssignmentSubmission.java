package com.example.javaproject.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Entity representing a student's submission for an assignment.
 */
@Entity
@Table(name = "assignment_submissions")
public class AssignmentSubmission {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "students", "modules"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assignment_id", nullable = false)
    private Assignment assignment;
    
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;
    
    @Column(name = "submitted_file_name")
    private String submittedFileName;
    
    @Column(name = "submitted_file_url")
    private String submittedFileUrl;
    
    @Column(name = "submitted_file_size")
    private Long submittedFileSize;
    
    @Column(name = "submitted_file_type")
    private String submittedFileType;
    
    @Column(name = "submission_date")
    private LocalDateTime submissionDate;
    
    @Column(name = "grade")
    private BigDecimal grade;
    
    @Column(name = "feedback", length = 2000)
    private String feedback;
    
    @Column(name = "graded_date")
    private LocalDateTime gradedDate;
    
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "modulesResponsable"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "graded_by_id")
    private Teacher gradedBy;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private SubmissionStatus status = SubmissionStatus.SUBMITTED;
    
    @Column(name = "is_late")
    private Boolean isLate = false;

    @Column(name = "deleted")
    private Boolean deleted = false;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;
    
    public AssignmentSubmission() {}
    
    @PrePersist
    protected void onCreate() {
        if (submissionDate == null) {
            submissionDate = LocalDateTime.now();
        }
        if (status == null) {
            status = SubmissionStatus.SUBMITTED;
        }
        if (isLate == null) {
            isLate = false;
        }
        this.deleted = false;
    }
    
    // Getters and Setters
    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    
    public Assignment getAssignment() { return assignment; }
    public void setAssignment(Assignment assignment) { this.assignment = assignment; }
    
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    
    public String getSubmittedFileName() { return submittedFileName; }
    public void setSubmittedFileName(String submittedFileName) { this.submittedFileName = submittedFileName; }
    
    public String getSubmittedFileUrl() { return submittedFileUrl; }
    public void setSubmittedFileUrl(String submittedFileUrl) { this.submittedFileUrl = submittedFileUrl; }
    
    public Long getSubmittedFileSize() { return submittedFileSize; }
    public void setSubmittedFileSize(Long submittedFileSize) { this.submittedFileSize = submittedFileSize; }
    
    public String getSubmittedFileType() { return submittedFileType; }
    public void setSubmittedFileType(String submittedFileType) { this.submittedFileType = submittedFileType; }
    
    public LocalDateTime getSubmissionDate() { return submissionDate; }
    public void setSubmissionDate(LocalDateTime submissionDate) { this.submissionDate = submissionDate; }
    
    public BigDecimal getGrade() { return grade; }
    public void setGrade(BigDecimal grade) { this.grade = grade; }
    
    public String getFeedback() { return feedback; }
    public void setFeedback(String feedback) { this.feedback = feedback; }
    
    public LocalDateTime getGradedDate() { return gradedDate; }
    public void setGradedDate(LocalDateTime gradedDate) { this.gradedDate = gradedDate; }
    
    public Teacher getGradedBy() { return gradedBy; }
    public void setGradedBy(Teacher gradedBy) { this.gradedBy = gradedBy; }
    
    public SubmissionStatus getStatus() { return status; }
    public void setStatus(SubmissionStatus status) { this.status = status; }
    
    public Boolean getIsLate() { return isLate; }
    public void setIsLate(Boolean isLate) { this.isLate = isLate; }
    
    public Boolean getDeleted() { return deleted; }
    public void setDeleted(Boolean deleted) { this.deleted = deleted; }
    public LocalDateTime getDeletedAt() { return deletedAt; }
    public void setDeletedAt(LocalDateTime deletedAt) { this.deletedAt = deletedAt; }
}
