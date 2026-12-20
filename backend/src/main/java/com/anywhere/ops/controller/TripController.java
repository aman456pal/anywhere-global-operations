package com.anywhere.ops.controller;
import com.anywhere.ops.model.Trip;
import com.anywhere.ops.repo.TripRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/trips")
public class TripController {
 private final TripRepository repo;
 public TripController(TripRepository repo){this.repo=repo;}
 @GetMapping public List<Trip> all(){return repo.findAll();}
 @PostMapping public Trip create(@RequestBody Trip t){t.id=null;return repo.save(t);}
 @PutMapping("/{id}") public Trip update(@PathVariable Long id,@RequestBody Trip t){Trip x=repo.findById(id).orElseThrow();x.guestName=t.guestName;x.tripReference=t.tripReference;x.startDate=t.startDate;x.endDate=t.endDate;x.coordinator=t.coordinator;x.flightStatus=t.flightStatus;x.hotelStatus=t.hotelStatus;x.transferStatus=t.transferStatus;x.activitiesStatus=t.activitiesStatus;x.paymentStatus=t.paymentStatus;x.overallStatus=t.overallStatus;x.nextFollowUpDate=t.nextFollowUpDate;x.notes=t.notes;return repo.save(x);}
 @DeleteMapping("/{id}") public void delete(@PathVariable Long id){repo.deleteById(id);}
}
