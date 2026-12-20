package com.anywhere.ops.repo;
import com.anywhere.ops.model.TaskItem;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TaskRepository extends JpaRepository<TaskItem,Long> {}
