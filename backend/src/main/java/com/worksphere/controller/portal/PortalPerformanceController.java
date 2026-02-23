package com.worksphere.controller.portal;

import com.worksphere.model.Performance;
import com.worksphere.repository.UserRepository;
import com.worksphere.service.PerformanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/portal/performance")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class PortalPerformanceController {

    @Autowired
    private PerformanceService performanceService;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/my-performance")
    public ResponseEntity<List<Performance>> getMyPerformance(Authentication authentication) {
        String userId = resolveCurrentUserId(authentication);
        List<Performance> performances = performanceService.getPerformancesByUserId(userId);
        return ResponseEntity.ok(performances);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Performance> getPerformanceById(@PathVariable String id, Authentication authentication) {
        String userId = resolveCurrentUserId(authentication);
        
        Performance performance = performanceService.getPerformanceById(id)
                .orElseThrow(() -> new RuntimeException("Performance not found"));
        
        // Verify the performance belongs to the user
        if (!performance.getUserId().equals(userId)) {
            return ResponseEntity.status(403).build();
        }
        
        return ResponseEntity.ok(performance);
    }

    private String resolveCurrentUserId(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || authentication.getName().isBlank()) {
            throw new RuntimeException("User context missing");
        }
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .map(com.worksphere.entity.User::getId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
}
