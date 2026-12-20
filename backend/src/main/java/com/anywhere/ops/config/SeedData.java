package com.anywhere.ops.config;
import com.anywhere.ops.model.*;
import com.anywhere.ops.repo.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import org.springframework.security.crypto.password.PasswordEncoder;
@Configuration
public class SeedData {
 @Bean CommandLineRunner seed(UserRepository users, TeamRepository team, PasswordEncoder encoder){
  return args->{
   if(users.count()==0){AppUser u=new AppUser();u.name="Operations Admin";u.email="admin@anywhere.local";u.password=encoder.encode("ChangeMe123!");u.role="ADMIN";users.save(u);}
   if(team.count()==0){for(String n:new String[]{"Karl","Simran","Bhanu","Rayu","Abhinav"}){TeamMember m=new TeamMember();m.name=n;m.role="TEAM_MEMBER";team.save(m);}}
  };
 }
}
