package com.example.javaproject.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * Entity representing an assignment created by a teacher for students to complete.
 */
@Entity
@Table(name = "assignments")
public class Assignment {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    
    @Column(nullable = false)
    private String title;
    
    @Column(length = 5000)
    private String description;
    
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "students", "modules"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "module_id", nullable = false)
    private Module module;
    
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "modulesResponsable"})
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id", nullable = false)
    private Teacher createdBy;
    
    @Column(name = "due_date", nullable = false)
    private LocalDateTime dueDate;
    
    @Column(name = "max_points")
    private Integer maxPoints = 100;
    
    @Column(name = "created_date")
    private LocalDateTime createdDate;
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    @Column(name = "allows_file_upload")
    private Boolean allowsFileUpload = true;
    
    @Column(name = "max_file_size_mb")
    private Integer maxFileSizeMB = 10;
    
    @Column(name = "allowed_file_types")
    private String allowedFileTypes; // Comma-separated: pdf,doc,docx,zip
    
    // Attachment fields - for teacher-uploaded assignment files (instructions, rubrics, etc.)
    @Column(name = "attachment_file_name")
    private String attachmentFileName;
    
    @Column(name = "attachment_file_url")
    private String attachmentFileUrl;
    
    @Column(name = "attachment_file_size")
    private Long attachmentFileSize;
    
    @Column(name = "attachment_file_type")
    private String attachmentFileType;

    @Column(name = "deleted")
    private Boolean deleted = false;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;
    
    public Assignment() {}
    
    @PrePersist
    protected void onCreate() {
        createdDate = LocalDateTime.now();
        if (isActive == null) {
            isActive = true;
        }
        if (allowsFileUpload == null) {
            allowsFileUpload = true;
        }
        if (maxFileSizeMB == null) {
            maxFileSizeMB = 10;
        }
        this.deleted = false;
    }
    
    // Getters and Setters
    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    
    public Module getModule() { return module; }
    public void setModule(Module module) { this.module = module; }
    
    public Teacher getCreatedBy() { return createdBy; }
    public void setCreatedBy(Teacher createdBy) { this.createdBy = createdBy; }
    
    public LocalDateTime getDueDate() { return dueDate; }
    public void setDueDate(LocalDateTime dueDate) { this.dueDate = dueDate; }
    
    public Integer getMaxPoints() { return maxPoints; }
    public void setMaxPoints(Integer maxPoints) { this.maxPoints = maxPoints; }
    
    public LocalDateTime getCreatedDate() { return createdDate; }
    public void setCreatedDate(LocalDateTime createdDate) { this.createdDate = createdDate; }
    
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    
    public Boolean getAllowsFileUpload() { return allowsFileUpload; }
    public void setAllowsFileUpload(Boolean allowsFileUpload) { this.allowsFileUpload = allowsFileUpload; }
    
    public Integer getMaxFileSizeMB() { return maxFileSizeMB; }
    public void setMaxFileSizeMB(Integer maxFileSizeMB) { this.maxFileSizeMB = maxFileSizeMB; }
    
    public String getAllowedFileTypes() { return allowedFileTypes; }
    public void setAllowedFileTypes(String allowedFileTypes) { this.allowedFileTypes = allowedFileTypes; }
    
    public String getAttachmentFileName() { return attachmentFileName; }
    public void setAttachmentFileName(String attachmentFileName) { this.attachmentFileName = attachmentFileName; }
    
    public String getAttachmentFileUrl() { return attachmentFileUrl; }
    public void setAttachmentFileUrl(String attachmentFileUrl) { this.attachmentFileUrl = attachmentFileUrl; }
    
    public Long getAttachmentFileSize() { return attachmentFileSize; }
    public void setAttachmentFileSize(Long attachmentFileSize) { this.attachmentFileSize = attachmentFileSize; }
    
    public String getAttachmentFileType() { return attachmentFileType; }
    public void setAttachmentFileType(String attachmentFileType) { this.attachmentFileType = attachmentFileType; }
    
    public Boolean getDeleted() { return deleted; }
    public void setDeleted(Boolean deleted) { this.deleted = deleted; }
    public LocalDateTime getDeletedAt() { return deletedAt; }
    public void setDeletedAt(LocalDateTime deletedAt) { this.deletedAt = deletedAt; }
}
