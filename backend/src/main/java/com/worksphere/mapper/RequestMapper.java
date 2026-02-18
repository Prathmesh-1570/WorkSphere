package com.worksphere.mapper;

import com.worksphere.dto.request.RequestCreateDto;
import com.worksphere.dto.request.RequestResponseDto;
import com.worksphere.entity.Request;

public final class RequestMapper {

    private RequestMapper() {
    }

    public static Request toEntity(RequestCreateDto dto) {
        Request.RequestBuilder builder = Request.builder()
                .title(dto.getTitle())
                .description(dto.getDescription())
                .requesterId(dto.getRequesterId())
                .assigneeId(dto.getAssigneeId());

        if (dto.getPriority() != null) {
            builder.priority(dto.getPriority());
        }

        return builder.build();
    }

    public static RequestResponseDto toDto(Request request) {
        return RequestResponseDto.builder()
                .id(request.getId())
                .title(request.getTitle())
                .description(request.getDescription())
                .requesterId(request.getRequesterId())
                .assigneeId(request.getAssigneeId())
                .status(request.getStatus())
                .priority(request.getPriority())
                .createdAt(request.getCreatedAt())
                .updatedAt(request.getUpdatedAt())
                .build();
    }
}
