package com.task.service;


import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import com.task.entity.Task;
import com.task.entity.User;
import com.task.repository.TaskRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TaskService {
    private final TaskRepository taskRepository;

    public Task createTask(User user, Task task) {
        task.setUser(user);
        return taskRepository.save(task);
    }

    public List<Task> listTasksForUser(User user) {
        return taskRepository.findByUser(user);
    }

    public Task updateTask(User user, Long taskId, Task updated) {
        Task t = taskRepository.findById(taskId).orElseThrow(() -> new RuntimeException("Task not found"));
        if (!t.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Not authorized");
        }
        t.setTitle(updated.getTitle());
        t.setDescription(updated.getDescription());
        t.setCompleted(updated.isCompleted());
        return taskRepository.save(t);
    }

    public void deleteTask(User user, Long taskId) {
        Task t = taskRepository.findById(taskId).orElseThrow(() -> new RuntimeException("Task not found"));
        if (!t.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Not authorized");
        }
        taskRepository.delete(t);
    }
}

