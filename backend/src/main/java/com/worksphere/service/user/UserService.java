package com.worksphere.service.user;

import com.worksphere.dto.user.UserCreateRequestDto;
import com.worksphere.dto.user.UserResponseDto;

import java.util.List;

public interface UserService {
    UserResponseDto createUser(UserCreateRequestDto dto);

    List<UserResponseDto> getAllUsers();
}
