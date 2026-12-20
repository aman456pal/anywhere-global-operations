package com.anywhere.ops.controller;
import com.anywhere.ops.repo.UserRepository;
import com.anywhere.ops.security.JwtService;
import jakarta.validation.constraints.*;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.Map;
@RestController @RequestMapping("/api/auth")
public class AuthController {
 private final UserRepository users; private final PasswordEncoder encoder; private final JwtService jwt;
 public AuthController(UserRepository users,PasswordEncoder encoder,JwtService jwt){this.users=users;this.encoder=encoder;this.jwt=jwt;}
 public record LoginRequest(@Email @NotBlank String email,@NotBlank String password){}
 @PostMapping("/login") public ResponseEntity<?> login(@RequestBody LoginRequest r){
  var user=users.findByEmail(r.email()).orElse(null);
  if(user==null||!user.active||!encoder.matches(r.password(),user.password))return ResponseEntity.status(401).body(Map.of("message","Invalid email or password"));
  return ResponseEntity.ok(Map.of("token",jwt.generate(user.email,user.role),"user",Map.of("id",user.id,"name",user.name,"email",user.email,"role",user.role)));
 }
 @GetMapping("/me") public Object me(Principal p){return users.findByEmail(p.getName()).map(u->Map.of("id",u.id,"name",u.name,"email",u.email,"role",u.role)).orElseThrow();}
}
