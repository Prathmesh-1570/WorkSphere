package com.worksphere.mapper;

import com.worksphere.dto.user.UserCreateRequestDto;
import com.worksphere.dto.user.UserResponseDto;
import com.worksphere.entity.User;

public final class UserMapper {

    private UserMapper() {
    }

    public static User toEntity(UserCreateRequestDto dto) {
        return User.builder()
                .fullName(dto.getFullName())
                .email(dto.getEmail())
                .employeeCode(dto.getEmployeeCode())
                .departmentId(dto.getDepartmentId())
                .build();
    }

    public static UserResponseDto toDto(User user) {
        return UserResponseDto.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .employeeCode(user.getEmployeeCode())
                .departmentId(user.getDepartmentId())
                .roleIds(user.getRoleIds())
                .status(user.getStatus())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}
