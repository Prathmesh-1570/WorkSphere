package com.worksphere.service.request;

import com.worksphere.dto.request.RequestCreateDto;
import com.worksphere.dto.request.RequestResponseDto;

import java.util.List;

public interface RequestService {
    RequestResponseDto createRequest(RequestCreateDto dto);

    List<RequestResponseDto> getAllRequests();
}
