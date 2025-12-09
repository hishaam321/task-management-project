package com.task.dto;



import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor
public class TaskDto {
    private Long id;
    private String title;
    private String description;
    private boolean completed;
}

