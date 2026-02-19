package com.worksphere.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
public class RequestCreateDto {

    @NotBlank
    private String title;

    private String description;

    private String priority;

    private String status;

    @NotBlank
    private String createdBy;

    private String assignedTo;

    private Instant deadline;
}
