package com.worksphere.service.request;

import com.worksphere.dto.request.RequestCreateDto;
import com.worksphere.dto.request.RequestResponseDto;
import com.worksphere.entity.Request;
import com.worksphere.mapper.RequestMapper;
import com.worksphere.repository.RequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RequestServiceImpl implements RequestService {

    private final RequestRepository requestRepository;

    @Override
    public RequestResponseDto createRequest(RequestCreateDto dto) {
        Request request = RequestMapper.toEntity(dto);
        Request saved = requestRepository.save(request);
        return RequestMapper.toDto(saved);
    }

    @Override
    public List<RequestResponseDto> getAllRequests() {
        return requestRepository.findAll().stream()
                .map(RequestMapper::toDto)
                .toList();
    }
}
