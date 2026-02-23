package com.worksphere.service.request;

import com.worksphere.dto.request.RequestCreateDto;
import com.worksphere.dto.request.RequestResponseDto;
import com.worksphere.dto.request.RequestUpdateDto;
import com.worksphere.entity.Request;
import com.worksphere.mapper.RequestMapper;
import com.worksphere.repository.RequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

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

    @Override
    public RequestResponseDto getRequestById(String id) {
        Request request = requestRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));
        return RequestMapper.toDto(request);
    }

    @Override
    public RequestResponseDto updateRequest(String id, RequestUpdateDto dto) {
        Request request = requestRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));

        if (dto.getTitle() != null) request.setTitle(dto.getTitle());
        if (dto.getDescription() != null) request.setDescription(dto.getDescription());
        if (dto.getPriority() != null) request.setPriority(dto.getPriority());
        if (dto.getStatus() != null) request.setStatus(dto.getStatus());
        if (dto.getCreatedBy() != null) request.setCreatedBy(dto.getCreatedBy());
        if (dto.getAssignedTo() != null) request.setAssignedTo(dto.getAssignedTo());
        if (dto.getDeadline() != null) request.setDeadline(dto.getDeadline());

        Request saved = requestRepository.save(request);
        return RequestMapper.toDto(saved);
    }

    @Override
    public void deleteRequest(String id) {
        if (!requestRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found");
        }
        requestRepository.deleteById(id);
    }
}
