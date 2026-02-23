package com.worksphere.controller.portal;

import com.worksphere.model.Leave;
import com.worksphere.repository.UserRepository;
import com.worksphere.service.LeaveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/portal/leave")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class PortalLeaveController {

    @Autowired
    private LeaveService leaveService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/apply")
    public ResponseEntity<Leave> applyLeave(@RequestBody Leave leave, Authentication authentication) {
        String userId = resolveCurrentUserId(authentication);
        leave.setUserId(userId);
        Leave createdLeave = leaveService.createLeave(leave);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdLeave);
    }

    @GetMapping("/my-leaves")
    public ResponseEntity<List<Leave>> getMyLeaves(Authentication authentication) {
        String userId = resolveCurrentUserId(authentication);
        List<Leave> leaves = leaveService.getLeavesByUserId(userId);
        return ResponseEntity.ok(leaves);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancelLeave(@PathVariable String id, Authentication authentication) {
        String userId = resolveCurrentUserId(authentication);
        
        // Verify the leave belongs to the user
        Leave leave = leaveService.getLeaveById(id)
                .orElseThrow(() -> new RuntimeException("Leave not found"));
        
        if (!leave.getUserId().equals(userId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        
        leaveService.deleteLeave(id);
        return ResponseEntity.noContent().build();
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
