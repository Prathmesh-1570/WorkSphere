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
    private String phone;
    private String alternatePhone;
    private String designation;
    private String location;
    private String timezone;
    private String address;
    private String bio;
    private String bankAccountName;
    private String bankName;
    private String bankAccountNumber;
    private String bankIfscCode;
    private String roleId;
    private String department;
    private String departmentId;
    private String status;
    private Instant createdAt;
}
