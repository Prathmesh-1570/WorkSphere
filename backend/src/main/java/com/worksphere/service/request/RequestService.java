package com.worksphere.service.request;

import com.worksphere.dto.request.RequestCreateDto;
import com.worksphere.dto.request.RequestResponseDto;
import com.worksphere.dto.request.RequestUpdateDto;

import java.util.List;

public interface RequestService {
    RequestResponseDto createRequest(RequestCreateDto dto);

    List<RequestResponseDto> getAllRequests();

    RequestResponseDto getRequestById(String id);

    RequestResponseDto updateRequest(String id, RequestUpdateDto dto);

    void deleteRequest(String id);
}
