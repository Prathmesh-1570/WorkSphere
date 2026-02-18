package com.worksphere.dto.request;

import com.worksphere.entity.enums.RequestPriority;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RequestCreateDto {

    @NotBlank
    private String title;

    private String description;

    @NotBlank
    private String requesterId;

    private String assigneeId;

    private RequestPriority priority;
}
