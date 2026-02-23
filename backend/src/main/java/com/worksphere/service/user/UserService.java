package com.worksphere.service.user;

import com.worksphere.dto.user.UserCreateRequestDto;
import com.worksphere.dto.user.UserResponseDto;
import com.worksphere.dto.user.UserUpdateRequestDto;

import java.util.List;

public interface UserService {
    UserResponseDto createUser(UserCreateRequestDto dto);

    List<UserResponseDto> getAllUsers();

    UserResponseDto getUserById(String id);

    UserResponseDto updateUser(String id, UserUpdateRequestDto dto);

    void deleteUser(String id);
}
