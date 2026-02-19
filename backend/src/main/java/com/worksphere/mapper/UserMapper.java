package com.worksphere.mapper;

import com.worksphere.dto.user.UserCreateRequestDto;
import com.worksphere.dto.user.UserResponseDto;
import com.worksphere.entity.User;

public final class UserMapper {

    private UserMapper() {
    }

    public static User toEntity(UserCreateRequestDto dto) {
        return User.builder()
                .name(dto.getName())
                .email(dto.getEmail())
                .password(dto.getPassword())
                .phone(dto.getPhone())
                .roleId(dto.getRoleId())
                .departmentId(dto.getDepartmentId())
                .status(dto.getStatus())
                .build();
    }

    public static UserResponseDto toDto(User user) {
        return UserResponseDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .password(user.getPassword())
                .phone(user.getPhone())
                .roleId(user.getRoleId())
                .departmentId(user.getDepartmentId())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .build();
    }
}
