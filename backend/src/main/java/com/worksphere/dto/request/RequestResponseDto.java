package com.worksphere.dto.request;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class RequestResponseDto {

    private String id;
    private String title;
    private String description;
    private String priority;
    private String status;
    private String createdBy;
    private String assignedTo;
    private Instant deadline;
    private Instant createdAt;
}
