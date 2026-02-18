package com.worksphere.controller.request;

import com.worksphere.dto.request.RequestCreateDto;
import com.worksphere.dto.request.RequestResponseDto;
import com.worksphere.service.request.RequestService;
import com.worksphere.util.ApiPaths;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping(ApiPaths.REQUESTS)
@RequiredArgsConstructor
public class RequestController {

    private final RequestService requestService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RequestResponseDto createRequest(@Valid @RequestBody RequestCreateDto dto) {
        return requestService.createRequest(dto);
    }

    @GetMapping
    public List<RequestResponseDto> getRequests() {
        return requestService.getAllRequests();
    }
}
