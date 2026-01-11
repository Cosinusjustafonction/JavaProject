package com.example.javaproject.dto;

import java.util.UUID;

public class JwtAuthenticationResponse {
    private String accessToken;
    private String tokenType = "Bearer";
    private String role;
    private String username;
    private UUID userId;
    private UUID studentId;
    private UUID teacherId;

    public JwtAuthenticationResponse(String accessToken) {
        this.accessToken = accessToken;
        this.tokenType = "Bearer";
    }

    public JwtAuthenticationResponse(String accessToken, String role, String username, UUID userId, UUID studentId, UUID teacherId) {
        this.accessToken = accessToken;
        this.tokenType = "Bearer";
        this.role = role;
        this.username = username;
        this.userId = userId;
        this.studentId = studentId;
        this.teacherId = teacherId;
    }

    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }
    public String getTokenType() { return tokenType; }
    public void setTokenType(String tokenType) { this.tokenType = tokenType; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public UUID getStudentId() { return studentId; }
    public void setStudentId(UUID studentId) { this.studentId = studentId; }
    public UUID getTeacherId() { return teacherId; }
    public void setTeacherId(UUID teacherId) { this.teacherId = teacherId; }
}
