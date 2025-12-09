package com.task.controller;


import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseEntity;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import com.task.dto.TaskDto;
import com.task.entity.*;
import com.task.service.TaskService;
import com.task.service.UserService;
import com.task.util.Mapper;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor

public class TaskController {
    private final TaskService taskService;
    private final UserService userService;

    @PostMapping
    public TaskDto createTask(@AuthenticationPrincipal UserDetails userDetails,
                              @RequestBody TaskDto dto) {

        if (userDetails == null) {
            throw new RuntimeException("Not logged in");
        }

        User user = userService.findByUsername(userDetails.getUsername());
        Task task = taskService.createTask(user, Mapper.toEntity(dto));

        return Mapper.toDto(task);
    }

    @GetMapping
    public ResponseEntity<List<TaskDto>> getTasks(@AuthenticationPrincipal UserDetails userDetails) {
        User user = userService.findByUsername(userDetails.getUsername());
        List<TaskDto> list = taskService.listTasksForUser(user).stream().map(Mapper::toDto).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskDto> update(@AuthenticationPrincipal UserDetails userDetails,
                                          @PathVariable Long id,
                                          @RequestBody TaskDto dto) {
        User user = userService.findByUsername(userDetails.getUsername());
        Task updated = taskService.updateTask(user, id, Mapper.toEntity(dto));
        return ResponseEntity.ok(Mapper.toDto(updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@AuthenticationPrincipal UserDetails userDetails,
                                    @PathVariable Long id) {
        User user = userService.findByUsername(userDetails.getUsername());
        taskService.deleteTask(user, id);
        return ResponseEntity.noContent().build();
    }
}

