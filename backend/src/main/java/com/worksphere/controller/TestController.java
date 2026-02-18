package com.worksphere.controller;

import com.worksphere.repository.RequestRepository;
import com.worksphere.repository.UserRepository;
import com.worksphere.util.ApiPaths;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping(ApiPaths.TEST)
@RequiredArgsConstructor
public class TestController {

    private final UserRepository userRepository;
    private final RequestRepository requestRepository;

    @GetMapping("/ping")
    public Map<String, Object> ping() {
        return Map.of(
                "service", "WorkSphere API",
                "status", "UP"
        );
    }

    @GetMapping("/db-status")
    public Map<String, Object> dbStatus() {
        return Map.of(
                "database", "MongoDB Atlas",
                "connected", true,
                "usersCount", userRepository.count(),
                "requestsCount", requestRepository.count()
        );
    }
}
