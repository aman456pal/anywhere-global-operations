package com.anywhere.ops.repo;
import com.anywhere.ops.model.Trip;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TripRepository extends JpaRepository<Trip,Long> {}
