package com.example.javaproject.model;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.util.UUID;

@Entity
@Table(name = "rooms")
public class Room {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "nom_salle")
    private String nomSalle;

    private Integer capacite;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "equipements", columnDefinition = "jsonb")
    private String equipements;

    private Boolean disponibilites;

    public Room() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getNomSalle() { return nomSalle; }
    public void setNomSalle(String nomSalle) { this.nomSalle = nomSalle; }
    public Integer getCapacite() { return capacite; }
    public void setCapacite(Integer capacite) { this.capacite = capacite; }
    public String getEquipements() { return equipements; }
    public void setEquipements(String equipements) { this.equipements = equipements; }
    public Boolean getDisponibilites() { return disponibilites; }
    public void setDisponibilites(Boolean disponibilites) { this.disponibilites = disponibilites; }
}
