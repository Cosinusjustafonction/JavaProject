package com.example.javaproject.model;

/**
 * Enum representing the status of an assignment submission.
 */
public enum SubmissionStatus {
    SUBMITTED,      // Student has submitted the assignment
    GRADED,         // Teacher has graded the assignment
    RETURNED,       // Assignment has been graded and returned to student
    LATE            // Submission was submitted after due date
}
