package com.worksphere.dto.user;

import com.worksphere.entity.enums.UserStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.Set;

@Getter
@Builder
public class UserResponseDto {

    private String id;
    private String fullName;
    private String email;
    private String employeeCode;
    private String departmentId;
    private Set<String> roleIds;
    private UserStatus status;
    private Instant createdAt;
    private Instant updatedAt;
}
