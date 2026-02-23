package com.worksphere.controller.portal;

import com.worksphere.entity.AttendanceRecord;
import com.worksphere.repository.AttendanceRecordRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendancePortalController {

    private final AttendanceRecordRepository attendanceRecordRepository;

    @PostMapping("/checkin")
    public AttendanceRecord checkIn(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId,
            @RequestBody(required = false) Map<String, String> payload
    ) {
        PortalAccessGuard.validateToken(authorization);

        AttendanceRecord record = AttendanceRecord.builder()
                .employeeId(userId)
                .date(LocalDate.now())
                .checkIn(LocalDateTime.now())
                .gpsLocation(payload == null ? null : payload.get("gpsLocation"))
                .late(false)
                .overtimeHours(0.0)
                .build();

        return attendanceRecordRepository.save(record);
    }

    @PostMapping("/checkout")
    public AttendanceRecord checkOut(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId
    ) {
        PortalAccessGuard.validateToken(authorization);

        List<AttendanceRecord> records = attendanceRecordRepository.findByEmployeeIdOrderByDateDesc(userId);
        AttendanceRecord today = records.stream()
                .filter(item -> LocalDate.now().equals(item.getDate()))
                .findFirst()
                .orElse(AttendanceRecord.builder().employeeId(userId).date(LocalDate.now()).checkIn(LocalDateTime.now()).build());

        today.setCheckOut(LocalDateTime.now());
        today.setWorkHours(8.0);
        return attendanceRecordRepository.save(today);
    }

    @GetMapping("/my-records")
    public List<AttendanceRecord> getMyAttendance(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId
    ) {
        PortalAccessGuard.validateToken(authorization);
        return attendanceRecordRepository.findByEmployeeIdOrderByDateDesc(userId);
    }
}
