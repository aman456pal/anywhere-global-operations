package com.anywhere.ops.repo;
import com.anywhere.ops.model.TeamMember;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TeamRepository extends JpaRepository<TeamMember,Long> {}
