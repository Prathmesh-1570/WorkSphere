package com.worksphere.dto.auth;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthResponseDto {

    private String accessToken;
    private String tokenType;
    private AuthUserDto user;
}
