package com.worksphere.dto.user;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter
@Builder
public class UserResponseDto {

    private String id;
    private String name;
    private String email;
    private String password;
    private String phone;
    private String roleId;
    private String departmentId;
    private String status;
    private Instant createdAt;
}
