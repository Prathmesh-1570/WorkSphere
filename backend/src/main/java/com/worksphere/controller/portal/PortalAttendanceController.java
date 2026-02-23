package com.worksphere.controller.portal;

import com.worksphere.model.Attendance;
import com.worksphere.repository.UserRepository;
import com.worksphere.service.AttendanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/portal/attendance")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class PortalAttendanceController {

    @Autowired
    private AttendanceService attendanceService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/check-in")
    public ResponseEntity<?> checkIn(Authentication authentication) {
        try {
            String userId = resolveCurrentUserId(authentication);
            Attendance attendance = attendanceService.checkIn(userId);
            return ResponseEntity.status(HttpStatus.CREATED).body(attendance);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @PostMapping("/check-out")
    public ResponseEntity<?> checkOut(Authentication authentication) {
        try {
            String userId = resolveCurrentUserId(authentication);
            Attendance attendance = attendanceService.checkOut(userId);
            return ResponseEntity.ok(attendance);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/my-attendance")
    public ResponseEntity<List<Attendance>> getMyAttendance(Authentication authentication) {
        String userId = resolveCurrentUserId(authentication);
        List<Attendance> attendances = attendanceService.getAttendancesByUserId(userId);
        return ResponseEntity.ok(attendances);
    }

    @GetMapping("/today")
    public ResponseEntity<?> getTodayAttendance(Authentication authentication) {
        String userId = resolveCurrentUserId(authentication);
        LocalDate today = LocalDate.now();
        return attendanceService.getAttendanceByUserIdAndDate(userId, today)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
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
