package com.worksphere.mapper;

import com.worksphere.dto.request.RequestCreateDto;
import com.worksphere.dto.request.RequestResponseDto;
import com.worksphere.entity.Request;

public final class RequestMapper {

    private RequestMapper() {
    }

    public static Request toEntity(RequestCreateDto dto) {
        return Request.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .priority(dto.getPriority())
                .status(dto.getStatus())
                .createdBy(dto.getCreatedBy())
                .assignedTo(dto.getAssignedTo())
                .deadline(dto.getDeadline())
                .build();
    }

    public static RequestResponseDto toDto(Request request) {
        return RequestResponseDto.builder()
                .id(request.getId())
                .title(request.getTitle())
                .description(request.getDescription())
                .priority(request.getPriority())
                .status(request.getStatus())
                .createdBy(request.getCreatedBy())
                .assignedTo(request.getAssignedTo())
                .deadline(request.getDeadline())
                .createdAt(request.getCreatedAt())
                .build();
    }
}
