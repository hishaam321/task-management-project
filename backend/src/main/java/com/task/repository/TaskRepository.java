package com.task.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.task.entity.Task;
import com.task.entity.User;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByUser(User user);
}

