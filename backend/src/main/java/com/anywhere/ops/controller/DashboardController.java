package com.anywhere.ops.controller;
import com.anywhere.ops.repo.*;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;
@RestController @RequestMapping("/api/dashboard")
public class DashboardController {
 private final TaskRepository tasks; private final TripRepository trips;
 public DashboardController(TaskRepository tasks,TripRepository trips){this.tasks=tasks;this.trips=trips;}
 @GetMapping public Map<String,Object> dashboard(){
  var all=tasks.findAll();var ts=trips.findAll();LocalDate today=LocalDate.now();
  long open=all.stream().filter(t->!List.of("Completed","Cancelled").contains(t.status)).count();
  long overdue=all.stream().filter(t->!List.of("Completed","Cancelled").contains(t.status)&&t.dueDate!=null&&t.dueDate.isBefore(today)).count();
  long waiting=all.stream().filter(t->"Waiting for Supplier".equals(t.status)).count();
  long urgent=all.stream().filter(t->"Urgent".equals(t.priority)&&!List.of("Completed","Cancelled").contains(t.status)).count();
  long completed=all.stream().filter(t->"Completed".equals(t.status)).count();
  long activeTrips=ts.stream().filter(t->"In Progress".equals(t.overallStatus)).count();
  Map<String,Long> byStatus=new LinkedHashMap<>();for(String s:List.of("Not Started","In Progress","Waiting for Supplier","Waiting for Internal Team","Awaiting Guest","On Hold","Completed","Cancelled"))byStatus.put(s,all.stream().filter(t->s.equals(t.status)).count());
  long unassigned=all.stream().filter(t->t.owner==null||t.owner.isBlank()).filter(t->!List.of("Completed","Cancelled").contains(t.status)).count();
  long noDue=all.stream().filter(t->t.dueDate==null).filter(t->!List.of("Completed","Cancelled").contains(t.status)).count();
  long follow=all.stream().filter(t->t.followUpDate!=null&&!t.followUpDate.isAfter(today)).filter(t->!List.of("Completed","Cancelled").contains(t.status)).count();
  return Map.of("openTasks",open,"overdueTasks",overdue,"waitingForSupplier",waiting,"urgentOpenTasks",urgent,"completedTasks",completed,"tripsInProgress",activeTrips,"tasksByStatus",byStatus,"unassignedOpenTasks",unassigned,"openTasksWithoutDueDate",noDue,"followUpsDue",follow);
 }
}
