package com.anywhere.ops.model;
import jakarta.persistence.*;
import java.time.LocalDate;
@Entity @Table(name="tasks")
public class TaskItem {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @Column(nullable=false) public String title;
 @Column(length=2000) public String description;
 public String category;
 public String priority = "Medium";
 public String status = "Not Started";
 public String owner;
 public LocalDate createdDate = LocalDate.now();
 public LocalDate dueDate;
 public LocalDate followUpDate;
 public String guestTripRef;
 @Column(length=2000) public String notes;
 public TaskItem() {}
}
