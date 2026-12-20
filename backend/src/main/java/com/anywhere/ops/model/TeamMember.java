package com.anywhere.ops.model;
import jakarta.persistence.*;
@Entity @Table(name="team_members")
public class TeamMember {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @Column(nullable=false) public String name;
 public String role = "TEAM_MEMBER";
 public String email;
 public boolean active = true;
 public TeamMember() {}
}
