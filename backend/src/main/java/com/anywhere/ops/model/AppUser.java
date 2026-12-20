package com.anywhere.ops.model;
import jakarta.persistence.*;
@Entity @Table(name="app_users")
public class AppUser {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @Column(nullable=false, unique=true) public String email;
 @Column(nullable=false) public String password;
 @Column(nullable=false) public String name;
 @Column(nullable=false) public String role = "ADMIN";
 @Column(nullable=false) public boolean active = true;
 public AppUser() {}
}
