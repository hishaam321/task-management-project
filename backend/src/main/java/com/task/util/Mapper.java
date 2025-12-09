package com.task.util;

import com.task.dto.TaskDto;
import com.task.entity.Task;

public class Mapper {
    public static TaskDto toDto(Task t) {
        if (t == null) return null;
        TaskDto dto = new TaskDto();
        dto.setId(t.getId());
        dto.setTitle(t.getTitle());
        dto.setDescription(t.getDescription());
        dto.setCompleted(t.isCompleted());
        return dto;
    }

    public static Task toEntity(TaskDto dto) {
        if (dto == null) return null;
        Task t = new Task();
        t.setId(dto.getId());
        t.setTitle(dto.getTitle());
        t.setDescription(dto.getDescription());
        t.setCompleted(dto.isCompleted());
        return t;
    }
}

