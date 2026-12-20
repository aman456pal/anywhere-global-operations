package com.anywhere.ops.controller;
import com.anywhere.ops.model.TeamMember;
import com.anywhere.ops.repo.TeamRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController @RequestMapping("/api/team")
public class TeamController {
 private final TeamRepository repo;
 public TeamController(TeamRepository repo){this.repo=repo;}
 @GetMapping public List<TeamMember> all(){return repo.findAll();}
 @PostMapping public TeamMember create(@RequestBody TeamMember t){t.id=null;return repo.save(t);}
 @PutMapping("/{id}") public TeamMember update(@PathVariable Long id,@RequestBody TeamMember t){TeamMember x=repo.findById(id).orElseThrow();x.name=t.name;x.role=t.role;x.email=t.email;x.active=t.active;return repo.save(x);}
 @DeleteMapping("/{id}") public void delete(@PathVariable Long id){repo.deleteById(id);}
}
