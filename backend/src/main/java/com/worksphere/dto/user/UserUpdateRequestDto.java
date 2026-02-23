package com.worksphere.dto.user;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserUpdateRequestDto {

    private String name;
    private String email;
    private String password;
    private String phone;
    private String roleId;
    private String departmentId;
    private String status;
}
