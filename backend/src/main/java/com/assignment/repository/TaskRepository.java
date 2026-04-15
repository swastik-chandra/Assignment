package com.assignment.repository;

import com.assignment.entity.Task;
import com.assignment.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByUserOrderByIdDesc(User user);
    List<Task> findAllByOrderByIdDesc();
}
