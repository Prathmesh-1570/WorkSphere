package com.worksphere.controller.request;

import com.worksphere.dto.request.RequestCreateDto;
import com.worksphere.dto.request.RequestResponseDto;
import com.worksphere.dto.request.RequestUpdateDto;
import com.worksphere.service.request.RequestService;
import com.worksphere.util.ApiPaths;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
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

    @GetMapping("/{id}")
    public RequestResponseDto getRequestById(@PathVariable String id) {
        return requestService.getRequestById(id);
    }

    @PutMapping("/{id}")
    public RequestResponseDto updateRequest(@PathVariable String id, @RequestBody RequestUpdateDto dto) {
        return requestService.updateRequest(id, dto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRequest(@PathVariable String id) {
        requestService.deleteRequest(id);
    }
}
