package com.worksphere.dto.request;

import com.worksphere.entity.enums.RequestPriority;
import com.worksphere.entity.enums.RequestStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class RequestResponseDto {

    private String id;
    private String title;
    private String description;
    private String requesterId;
    private String assigneeId;
    private RequestStatus status;
    private RequestPriority priority;
    private Instant createdAt;
    private Instant updatedAt;
}
