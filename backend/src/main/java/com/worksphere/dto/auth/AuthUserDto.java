package com.worksphere.dto.auth;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthUserDto {

    private String id;
    private String name;
    private String email;
    private String role;
    private String department;
    private String departmentId;
    private String plan;
    private boolean onboardingCompleted;
}
