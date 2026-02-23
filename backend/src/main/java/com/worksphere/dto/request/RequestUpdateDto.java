package com.worksphere.dto.request;

import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
public class RequestUpdateDto {

    private String title;
    private String description;
    private String priority;
    private String status;
    private String createdBy;
    private String assignedTo;
    private Instant deadline;
}
