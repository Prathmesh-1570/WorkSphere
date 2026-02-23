package com.worksphere.controller.portal;

import com.worksphere.entity.AttendanceRecord;
import com.worksphere.entity.EmployeeRecord;
import com.worksphere.entity.LeaveRecord;
import com.worksphere.entity.ManagerRecord;
import com.worksphere.entity.PayrollRecord;
import com.worksphere.entity.PerformanceRecord;
import com.worksphere.entity.PortalRequest;
import com.worksphere.entity.TaskRecord;
import com.worksphere.repository.AttendanceRecordRepository;
import com.worksphere.repository.EmployeeRecordRepository;
import com.worksphere.repository.LeaveRecordRepository;
import com.worksphere.repository.ManagerRecordRepository;
import com.worksphere.repository.PayrollRecordRepository;
import com.worksphere.repository.PerformanceRecordRepository;
import com.worksphere.repository.PortalRequestRepository;
import com.worksphere.repository.TaskRecordRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/manager")
@RequiredArgsConstructor
public class ManagerPortalController {

    private final EmployeeRecordRepository employeeRecordRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final LeaveRecordRepository leaveRecordRepository;
    private final TaskRecordRepository taskRecordRepository;
    private final PortalRequestRepository portalRequestRepository;
    private final PerformanceRecordRepository performanceRecordRepository;
    private final PayrollRecordRepository payrollRecordRepository;
    private final ManagerRecordRepository managerRecordRepository;

    @GetMapping("/team")
    public List<EmployeeRecord> getTeam(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);
        return employeeRecordRepository.findByManagerIdOrderByNameAsc(managerId);
    }

    @PostMapping("/team")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public EmployeeRecord addTeamMember(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role,
            @RequestBody Map<String, Object> payload
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        String name = payload.get("name") == null ? "" : String.valueOf(payload.get("name")).trim();
        String email = payload.get("email") == null ? "" : String.valueOf(payload.get("email")).trim().toLowerCase(Locale.ROOT);
        String department = resolveManagerDepartment(managerId)
            .orElseGet(() -> payload.get("department") == null ? "" : String.valueOf(payload.get("department")).trim());
        String phone = payload.get("phone") == null ? "" : String.valueOf(payload.get("phone")).trim();
        boolean active = payload.get("active") == null || Boolean.parseBoolean(String.valueOf(payload.get("active")));

        if (name.isBlank() || email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name and email are required.");
        }

        EmployeeRecord employee = EmployeeRecord.builder()
                .employeeId("EMP-" + System.currentTimeMillis())
                .name(name)
                .email(email)
                .role("EMPLOYEE")
                .managerId(managerId)
                .department(department)
                .phone(phone)
                .active(active)
                .build();

        return employeeRecordRepository.save(employee);
    }

    @GetMapping("/team/{id}")
    public EmployeeRecord getTeamMember(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role,
            @PathVariable String id
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        Set<String> teamIds = getTeamIds(managerId);
        PortalAccessGuard.validateManagerTeamAccess(id, teamIds);
        return employeeRecordRepository.findByEmployeeId(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found"));
    }

    @GetMapping("/attendance/team")
    public List<AttendanceRecord> teamAttendance(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        List<String> ids = getTeamIds(managerId).stream().toList();
        if (ids.isEmpty()) {
            return List.of();
        }
        return attendanceRecordRepository.findByEmployeeIdInOrderByDateDesc(ids);
    }

    @GetMapping("/leave/pending")
    public List<LeaveRecord> pendingLeaves(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        List<String> ids = getTeamIds(managerId).stream().toList();
        if (ids.isEmpty()) {
            return List.of();
        }
        return leaveRecordRepository.findByEmployeeIdInAndStatusOrderByFromDateDesc(ids, "PENDING");
    }

    @PutMapping("/leave/approve/{id}")
    public LeaveRecord approveLeave(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role,
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> payload
    ) {
        return updateLeaveDecision(authorization, managerId, role, id, "APPROVED", payload);
    }

    @PutMapping("/leave/reject/{id}")
    public LeaveRecord rejectLeave(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role,
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> payload
    ) {
        return updateLeaveDecision(authorization, managerId, role, id, "REJECTED", payload);
    }

    @PostMapping("/tasks/create")
    public TaskRecord createTask(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role,
            @RequestBody TaskRecord payload
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);
        PortalAccessGuard.validateManagerTeamAccess(payload.getEmployeeId(), getTeamIds(managerId));

        payload.setStatus(payload.getStatus() == null ? "PENDING" : payload.getStatus().toUpperCase());
        return taskRecordRepository.save(payload);
    }

    @GetMapping("/tasks")
    public List<TaskRecord> teamTasks(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        List<String> ids = getTeamIds(managerId).stream().toList();
        if (ids.isEmpty()) {
            return List.of();
        }
        return taskRecordRepository.findByEmployeeIdInOrderByDeadlineAsc(ids);
    }

    @PutMapping("/tasks/update/{id}")
    public TaskRecord updateTask(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role,
            @PathVariable String id,
            @RequestBody Map<String, String> payload
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        TaskRecord task = taskRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
        PortalAccessGuard.validateManagerTeamAccess(task.getEmployeeId(), getTeamIds(managerId));

        task.setTitle(payload.getOrDefault("title", task.getTitle()));
        task.setDetails(payload.getOrDefault("details", task.getDetails()));
        task.setDeadline(payload.getOrDefault("deadline", task.getDeadline()));
        task.setStatus(payload.getOrDefault("status", task.getStatus()));
        task.setComments(payload.getOrDefault("comments", task.getComments()));

        return taskRecordRepository.save(task);
    }

    @GetMapping("/requests/pending")
    public List<PortalRequest> pendingRequests(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        List<String> ids = getTeamIds(managerId).stream().toList();
        if (ids.isEmpty()) {
            return List.of();
        }
        return portalRequestRepository.findByEmployeeIdInAndStatusOrderByIdDesc(ids, "PENDING");
    }

    @PutMapping("/requests/approve/{id}")
    public PortalRequest approveRequest(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role,
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> payload
    ) {
        return updateRequestDecision(authorization, managerId, role, id, "APPROVED", payload);
    }

    @PutMapping("/requests/reject/{id}")
    public PortalRequest rejectRequest(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role,
            @PathVariable String id,
            @RequestBody(required = false) Map<String, String> payload
    ) {
        return updateRequestDecision(authorization, managerId, role, id, "REJECTED", payload);
    }

    @GetMapping("/performance/team")
    public List<PerformanceRecord> teamPerformance(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        List<String> ids = getTeamIds(managerId).stream().toList();
        if (ids.isEmpty()) {
            return List.of();
        }
        return performanceRecordRepository.findByEmployeeIdInOrderByPeriodDesc(ids);
    }

    @PostMapping("/performance/review")
    public PerformanceRecord submitReview(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role,
            @RequestBody PerformanceRecord payload
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);
        PortalAccessGuard.validateManagerTeamAccess(payload.getEmployeeId(), getTeamIds(managerId));

        EmployeeRecord employee = employeeRecordRepository.findByEmployeeId(payload.getEmployeeId())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found"));

        payload.setReviewerId(managerId);
        payload.setCompanyId(employee.getCompanyId());
        payload.setPeriod(payload.getPeriod() == null ? LocalDate.now().toString() : payload.getPeriod());
        return performanceRecordRepository.save(payload);
    }

    @GetMapping("/payroll/team")
    public List<PayrollRecord> teamPayroll(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role,
            @RequestHeader(value = "X-Can-Manage-Payroll", defaultValue = "false") String payrollPermission
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        if (!"true".equalsIgnoreCase(payrollPermission)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Payroll view is not enabled for this manager.");
        }

        List<String> ids = getTeamIds(managerId).stream().toList();
        if (ids.isEmpty()) {
            return List.of();
        }
        return payrollRecordRepository.findByEmployeeIdInOrderByMonthDesc(ids);
    }

    @GetMapping("/reports/attendance")
    public Map<String, Object> attendanceReport(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        List<String> ids = getTeamIds(managerId).stream().toList();
        if (ids.isEmpty()) {
            return Map.of("summary", Map.of("present", 0, "absent", 0, "late", 0), "records", List.of());
        }

        LocalDate today = LocalDate.now();
        LocalDate from = today.minusDays(30);
        List<AttendanceRecord> records = attendanceRecordRepository.findByEmployeeIdInAndDateBetweenOrderByDateDesc(ids, from, today);

        long late = records.stream().filter(record -> Boolean.TRUE.equals(record.getLate())).count();
        long present = records.stream().filter(record -> record.getCheckIn() != null).count();

        Map<String, Object> summary = new HashMap<>();
        summary.put("present", present);
        summary.put("absent", Math.max(0, (ids.size() * 30L) - present));
        summary.put("late", late);

        return Map.of("summary", summary, "records", records);
    }

    @GetMapping("/reports/tasks")
    public Map<String, Object> taskReport(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        List<String> ids = getTeamIds(managerId).stream().toList();
        if (ids.isEmpty()) {
            return Map.of("summary", Map.of(), "records", List.of());
        }

        List<TaskRecord> tasks = taskRecordRepository.findByEmployeeIdInOrderByDeadlineAsc(ids);
        Map<String, Long> byStatus = tasks.stream()
                .collect(Collectors.groupingBy(task -> task.getStatus() == null ? "UNKNOWN" : task.getStatus().toUpperCase(), Collectors.counting()));

        return Map.of("summary", byStatus, "records", tasks);
    }

    @GetMapping("/reports/performance")
    public Map<String, Object> performanceReport(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String managerId,
            @RequestHeader(value = "X-Role", defaultValue = "MANAGER") String role
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        List<String> ids = getTeamIds(managerId).stream().toList();
        if (ids.isEmpty()) {
            return Map.of("summary", Map.of("averageScore", 0), "records", List.of());
        }

        List<PerformanceRecord> records = performanceRecordRepository.findByEmployeeIdInOrderByPeriodDesc(ids);
        double average = records.stream()
                .map(PerformanceRecord::getScore)
                .filter(score -> score != null)
                .mapToDouble(Double::doubleValue)
                .average()
                .orElse(0.0);

        return Map.of(
                "summary", Map.of("averageScore", Math.round(average * 100.0) / 100.0, "reviews", records.size()),
                "records", records
        );
    }

    private LeaveRecord updateLeaveDecision(
            String authorization,
            String managerId,
            String role,
            String leaveId,
            String decision,
            Map<String, String> payload
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        LeaveRecord record = leaveRecordRepository.findById(leaveId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Leave request not found"));
        PortalAccessGuard.validateManagerTeamAccess(record.getEmployeeId(), getTeamIds(managerId));

        String note = payload == null ? null : payload.get("comment");
        record.setStatus(note == null || note.isBlank() ? decision : decision + " - " + note);
        return leaveRecordRepository.save(record);
    }

    private PortalRequest updateRequestDecision(
            String authorization,
            String managerId,
            String role,
            String requestId,
            String decision,
            Map<String, String> payload
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateManagerRole(role);

        PortalRequest request = portalRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));
        PortalAccessGuard.validateManagerTeamAccess(request.getEmployeeId(), getTeamIds(managerId));

        String note = payload == null ? null : payload.get("note");
        request.setStatus(note == null || note.isBlank() ? decision : decision + " - " + note);
        return portalRequestRepository.save(request);
    }

    private Set<String> getTeamIds(String managerId) {
        return employeeRecordRepository.findByManagerIdOrderByNameAsc(managerId)
                .stream()
                .map(EmployeeRecord::getEmployeeId)
                .collect(Collectors.toSet());
    }

    private Optional<String> resolveManagerDepartment(String managerId) {
        Optional<ManagerRecord> byManagerUserId = managerRecordRepository.findByManagerId(managerId);
        if (byManagerUserId.isPresent() && byManagerUserId.get().getDepartment() != null && !byManagerUserId.get().getDepartment().isBlank()) {
            return Optional.of(byManagerUserId.get().getDepartment());
        }

        Optional<ManagerRecord> byRecordId = managerRecordRepository.findById(managerId);
        if (byRecordId.isPresent() && byRecordId.get().getDepartment() != null && !byRecordId.get().getDepartment().isBlank()) {
            return Optional.of(byRecordId.get().getDepartment());
        }

        return Optional.empty();
    }
}
