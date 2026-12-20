package com.anywhere.ops.model;
import jakarta.persistence.*;
import java.time.LocalDate;
@Entity @Table(name="trips")
public class Trip {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @Column(nullable=false) public String guestName;
 public String tripReference;
 public LocalDate startDate;
 public LocalDate endDate;
 public String coordinator;
 public String flightStatus = "Pending";
 public String hotelStatus = "Pending";
 public String transferStatus = "Pending";
 public String activitiesStatus = "Pending";
 public String paymentStatus = "Pending";
 public String overallStatus = "Planning";
 public LocalDate nextFollowUpDate;
 @Column(length=2000) public String notes;
 public Trip() {}
}
