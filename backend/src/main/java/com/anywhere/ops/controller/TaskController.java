package com.anywhere.ops.controller;
import com.anywhere.ops.model.TaskItem;
import com.anywhere.ops.repo.TaskRepository;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/tasks")
public class TaskController {
 private final TaskRepository repo;
 public TaskController(TaskRepository repo){this.repo=repo;}
 @GetMapping public List<TaskItem> all(){return repo.findAll();}
 @PostMapping public TaskItem create(@Valid @RequestBody TaskItem t){t.id=null;if(t.createdDate==null)t.createdDate=java.time.LocalDate.now();return repo.save(t);}
 @PutMapping("/{id}") public TaskItem update(@PathVariable Long id,@RequestBody TaskItem t){TaskItem x=repo.findById(id).orElseThrow();x.title=t.title;x.description=t.description;x.category=t.category;x.priority=t.priority;x.status=t.status;x.owner=t.owner;x.dueDate=t.dueDate;x.followUpDate=t.followUpDate;x.guestTripRef=t.guestTripRef;x.notes=t.notes;return repo.save(x);}
 @DeleteMapping("/{id}") public void delete(@PathVariable Long id){repo.deleteById(id);}
}
