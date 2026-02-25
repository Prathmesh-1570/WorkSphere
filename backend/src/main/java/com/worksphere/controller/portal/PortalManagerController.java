package com.worksphere.controller.portal;

import com.worksphere.entity.AnnouncementRecord;
import com.worksphere.entity.DocumentRecord;
import com.worksphere.entity.EmployeeRecord;
import com.worksphere.entity.ManagerRecord;
import com.worksphere.entity.MessageRecord;
import com.worksphere.entity.PortalNotification;
import com.worksphere.entity.PortalRequest;
import com.worksphere.entity.PayrollRecord;
import com.worksphere.entity.Role;
import com.worksphere.entity.User;
import com.worksphere.entity.TaskRecord;
import com.worksphere.model.*;
import com.worksphere.repository.*;
import com.worksphere.service.PayrollComputationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.DayOfWeek;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

import java.util.LinkedHashMap;
@RestController
@RequestMapping("/api/portal/manager")
@RequiredArgsConstructor
public class PortalManagerController {

    private final UserRepository userRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;
    private final TaskRepository taskRepository;
    private final PerformanceRepository performanceRepository;
    private final PayrollRepository payrollRepository;
    private final PayrollRecordRepository payrollRecordRepository;
    private final DocumentRepository documentRepository;
    private final DepartmentRepository departmentRepository;
    private final ManagerRecordRepository managerRecordRepository;
    private final EmployeeRecordRepository employeeRecordRepository;
    private final AnnouncementRecordRepository announcementRecordRepository;
    private final MessageRecordRepository messageRecordRepository;
    private final PortalRequestRepository portalRequestRepository;
    private final DocumentRecordRepository documentRecordRepository;
    private final PortalNotificationRepository portalNotificationRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final TaskRecordRepository taskRecordRepository;
    private final PayrollComputationService payrollComputationService;

    // ============= TEAM MANAGEMENT =============
    
    @GetMapping("/team")
    public ResponseEntity<List<Map<String, Object>>> getTeamMembers(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        if (teamMemberIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        List<User> teamMembers = userRepository.findAll().stream()
            .filter(user -> teamMemberIds.contains(user.getId()))
                .collect(Collectors.toList());
        
        // Enrich with attendance data
        List<Map<String, Object>> result = new ArrayList<>();
        for (User user : teamMembers) {
            Map<String, Object> memberData = new HashMap<>();
            memberData.put("id", user.getId());
            memberData.put("name", user.getName());
            memberData.put("email", user.getEmail());
            memberData.put("phone", user.getPhone());
            memberData.put("departmentId", user.getDepartmentId());
            memberData.put("department", resolveDepartmentName(user.getDepartmentId()));
            memberData.put("roleId", user.getRoleId());
            memberData.put("status", user.getStatus());
            
            // Get today's attendance
            LocalDate today = LocalDate.now();
            Optional<Attendance> todayAttendance = attendanceRepository.findByUserIdAndDate(user.getId(), today);
            memberData.put("attendanceToday", todayAttendance.map(Attendance::getStatus).orElse("Absent"));
            
            result.add(memberData);
        }
        
        return ResponseEntity.ok(result);
    }

    @GetMapping("/team/{userId}")
    public ResponseEntity<Map<String, Object>> getTeamMember(
            Authentication authentication,
            @PathVariable String userId) {
        
        String managerId = getUserIdFromAuth(authentication);
        validateTeamAccess(managerId, userId);
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        
        Map<String, Object> result = new HashMap<>();
        result.put("id", user.getId());
        result.put("name", user.getName());
        result.put("email", user.getEmail());
        result.put("phone", user.getPhone());
        result.put("departmentId", user.getDepartmentId());
        result.put("department", resolveDepartmentName(user.getDepartmentId()));
        result.put("roleId", user.getRoleId());
        result.put("status", user.getStatus());
        result.put("createdAt", user.getCreatedAt());
        
        return ResponseEntity.ok(result);
    }

    @PostMapping("/team")
    public ResponseEntity<Map<String, Object>> addTeamMember(
            Authentication authentication,
            @RequestBody Map<String, Object> payload
    ) {
        String managerId = getUserIdFromAuth(authentication);
        User managerUser = userRepository.findById(managerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));

        String name = toSafeString(payload.get("name"));
        String email = normalizeEmail(payload.get("email"));
        String password = toSafeString(payload.get("password"));
        String phone = toSafeString(payload.get("phone"));

        if (name.isBlank() || email.isBlank() || password.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name, email, and password are required.");
        }

        if (userRepository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists.");
        }

        com.worksphere.entity.Department department = resolveAssignedDepartment(managerUser)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.FORBIDDEN, "No department assigned to this manager."));
        String departmentId = department.getId();

        boolean active = payload.get("active") == null || Boolean.parseBoolean(String.valueOf(payload.get("active")));

        User createdUser = userRepository.save(User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode(password))
                .phone(phone.isBlank() ? null : phone)
                .roleId("EMPLOYEE")
                .departmentId(departmentId)
                .status(active ? "ACTIVE" : "INACTIVE")
                .build());

        Optional<ManagerRecord> managerRecord = resolveManagerRecord(managerUser);
        String companyId = department.getCompanyId() == null
            ? managerRecord.map(ManagerRecord::getCompanyId).orElse(resolveCompanyId(managerId))
            : department.getCompanyId();

        employeeRecordRepository.save(EmployeeRecord.builder()
                .companyId(companyId)
                .employeeId(createdUser.getId())
                .name(createdUser.getName())
                .email(createdUser.getEmail())
                .role("EMPLOYEE")
                .managerId(managerRecord.map(ManagerRecord::getId).orElse(managerId))
                .department(department.getName())
                .phone(createdUser.getPhone())
                .active(active)
                .build());

        managerRecord.ifPresent(record -> {
            List<String> memberIds = record.getTeamMemberIds() == null
                    ? new ArrayList<>()
                    : new ArrayList<>(record.getTeamMemberIds());
            if (!memberIds.contains(createdUser.getId())) {
                memberIds.add(createdUser.getId());
                record.setTeamMemberIds(memberIds);
                managerRecordRepository.save(record);
            }
        });

        Map<String, Object> result = new HashMap<>();
        result.put("id", createdUser.getId());
        result.put("employeeId", createdUser.getId());
        result.put("name", createdUser.getName());
        result.put("email", createdUser.getEmail());
        result.put("phone", createdUser.getPhone());
        result.put("departmentId", createdUser.getDepartmentId());
        result.put("department", department.getName());
        result.put("roleId", createdUser.getRoleId());
        result.put("role", "Employee");
        result.put("status", createdUser.getStatus());
        result.put("attendanceToday", "Absent");

        return ResponseEntity.status(HttpStatus.CREATED).body(result);
    }

    // ============= ATTENDANCE MANAGEMENT =============
    
    @GetMapping("/attendance/team")
    public ResponseEntity<List<Attendance>> getTeamAttendance(
            Authentication authentication,
            @RequestParam(required = false) String date) {
        
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        
        if (teamMemberIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        
        List<Attendance> attendances;
        if (date != null) {
            LocalDate targetDate = LocalDate.parse(date);
            attendances = attendanceRepository.findByUserIdInAndDate(teamMemberIds, targetDate);
        } else {
            attendances = teamMemberIds.stream()
                    .flatMap(userId -> attendanceRepository.findByUserId(userId).stream())
                    .collect(Collectors.toList());
        }
        
        return ResponseEntity.ok(attendances);
    }

    @GetMapping("/attendance/summary")
    public ResponseEntity<Map<String, Object>> getAttendanceSummary(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        
        LocalDate today = LocalDate.now();
        List<Attendance> todayAttendances = attendanceRepository.findByUserIdInAndDate(teamMemberIds, today);
        
        long present = todayAttendances.stream().filter(a -> "Present".equals(a.getStatus())).count();
        long late = todayAttendances.stream().filter(a -> "Late".equals(a.getStatus())).count();
        long absent = teamMemberIds.size() - todayAttendances.size();
        
        Map<String, Object> summary = new HashMap<>();
        summary.put("date", today);
        summary.put("totalTeam", teamMemberIds.size());
        summary.put("present", present);
        summary.put("late", late);
        summary.put("absent", absent);
        
        return ResponseEntity.ok(summary);
    }

    // ============= LEAVE MANAGEMENT =============
    
    @GetMapping("/leave/pending")
    public ResponseEntity<List<Map<String, Object>>> getPendingLeaveRequests(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        
        if (teamMemberIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        
        List<Leave> pendingLeaves = leaveRepository.findByUserIdInAndStatus(teamMemberIds, "Pending");
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (Leave leave : pendingLeaves) {
            Map<String, Object> leaveData = enrichLeaveWithUser(leave);
            result.add(leaveData);
        }
        
        return ResponseEntity.ok(result);
    }

    @GetMapping("/leave/all")
    public ResponseEntity<List<Map<String, Object>>> getAllTeamLeaves(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        
        if (teamMemberIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        
        List<Leave> leaves = teamMemberIds.stream()
                .flatMap(userId -> leaveRepository.findByUserId(userId).stream())
                .collect(Collectors.toList());
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (Leave leave : leaves) {
            result.add(enrichLeaveWithUser(leave));
        }
        
        return ResponseEntity.ok(result);
    }

    @PutMapping("/leave/{leaveId}/approve")
    public ResponseEntity<Map<String, String>> approveLeave(
            Authentication authentication,
            @PathVariable String leaveId,
            @RequestBody(required = false) Map<String, String> body) {
        
        String managerId = getUserIdFromAuth(authentication);
        Leave leave = leaveRepository.findById(leaveId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Leave request not found"));
        
        validateTeamAccess(managerId, leave.getUserId());
        
        leave.setStatus("Approved");
        if (body != null && body.containsKey("comment")) {
            leave.setApproverComments(body.get("comment"));
        }
        leaveRepository.save(leave);
        createNotification(leave.getUserId(), "LEAVE_APPROVED", "Your leave request has been approved.");
        
        return ResponseEntity.ok(Map.of("message", "Leave request approved", "leaveId", leaveId));
    }

    @PutMapping("/leave/{leaveId}/reject")
    public ResponseEntity<Map<String, String>> rejectLeave(
            Authentication authentication,
            @PathVariable String leaveId,
            @RequestBody(required = false) Map<String, String> body) {
        
        String managerId = getUserIdFromAuth(authentication);
        Leave leave = leaveRepository.findById(leaveId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Leave request not found"));
        
        validateTeamAccess(managerId, leave.getUserId());
        
        leave.setStatus("Rejected");
        if (body != null && body.containsKey("comment")) {
            leave.setApproverComments(body.get("comment"));
        }
        leaveRepository.save(leave);
        createNotification(leave.getUserId(), "LEAVE_REJECTED", "Your leave request has been rejected.");
        
        return ResponseEntity.ok(Map.of("message", "Leave request rejected", "leaveId", leaveId));
    }

    // ============= TASK MANAGEMENT =============
    
    @GetMapping("/tasks/team")
    public ResponseEntity<List<Map<String, Object>>> getTeamTasks(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        
        if (teamMemberIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        
        // Fetch tasks from new TaskRecord system instead of old Task system
        List<TaskRecord> tasks = teamMemberIds.stream()
                .flatMap(employeeId -> taskRecordRepository.findByEmployeeIdOrderByDeadlineAsc(employeeId).stream())
                .collect(Collectors.toList());
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (TaskRecord task : tasks) {
            result.add(enrichTaskRecordWithUser(task));
        }
        
        return ResponseEntity.ok(result);
    }

    @PostMapping("/tasks/assign")
    public ResponseEntity<Map<String, Object>> assignTask(
            Authentication authentication,
            @RequestHeader(value = "X-Company-Id", required = false) String companyId,
            @RequestBody Map<String, Object> request) {
        
        String managerId = getUserIdFromAuth(authentication);
        String employeeId = (String) request.get("userId");
        validateTeamAccess(managerId, employeeId);
        
        // Get company ID from manager or use header
        if (companyId == null || companyId.isBlank()) {
            companyId = managerRecordRepository.findById(managerId)
                .map(ManagerRecord::getCompanyId)
                .orElse("default-company");
        }
        
        // Create TaskRecord (new system) instead of Task (old system)
        TaskRecord task = TaskRecord.builder()
            .companyId(companyId)
            .employeeId(employeeId)
            .title((String) request.get("title"))
            .details((String) request.get("description"))
            .deadline((String) request.get("deadline"))
            .status((String) request.getOrDefault("status", "Pending"))
            .priority((String) request.getOrDefault("priority", "Medium"))
            .lastUpdatedAt(java.time.LocalDateTime.now().toString())
            .build();
        
        TaskRecord saved = taskRecordRepository.save(task);
        
        // Create notification for employee
        PortalNotification notification = PortalNotification.builder()
            .employeeId(employeeId)
            .type("TASK_ASSIGNED")
            .message("A new task '" + task.getTitle() + "' has been assigned to you.")
            .createdAt(LocalDateTime.now().toString())
            .read(Boolean.FALSE)
            .build();
        portalNotificationRepository.save(notification);
        
        // Return task data
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("id", saved.getId());
        response.put("title", saved.getTitle());
        response.put("details", saved.getDetails());
        response.put("employeeId", saved.getEmployeeId());
        response.put("deadline", saved.getDeadline());
        response.put("status", saved.getStatus());
        response.put("priority", saved.getPriority());
        response.put("lastUpdatedAt", saved.getLastUpdatedAt());
        
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/tasks/{taskId}")
    public ResponseEntity<Map<String, Object>> updateTask(
            Authentication authentication,
            @PathVariable String taskId,
            @RequestBody Map<String, Object> updates) {
        
        String managerId = getUserIdFromAuth(authentication);
        TaskRecord task = taskRecordRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
        
        validateTeamAccess(managerId, task.getEmployeeId());
        
        if (updates.containsKey("title")) task.setTitle((String) updates.get("title"));
        if (updates.containsKey("description")) task.setDetails((String) updates.get("description"));
        if (updates.containsKey("details")) task.setDetails((String) updates.get("details"));
        if (updates.containsKey("status")) task.setStatus((String) updates.get("status"));
        if (updates.containsKey("priority")) task.setPriority((String) updates.get("priority"));
        if (updates.containsKey("deadline")) task.setDeadline((String) updates.get("deadline"));
        task.setLastUpdatedAt(java.time.LocalDateTime.now().toString());
        
        TaskRecord saved = taskRecordRepository.save(task);
        return ResponseEntity.ok(enrichTaskRecordWithUser(saved));
    }

    // ============= PERFORMANCE MANAGEMENT =============
    
    @GetMapping("/performance/team")
    public ResponseEntity<List<Map<String, Object>>> getTeamPerformance(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        
        if (teamMemberIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }
        
        List<Performance> performances = teamMemberIds.stream()
                .flatMap(userId -> performanceRepository.findByUserId(userId).stream())
                .collect(Collectors.toList());
        
        List<Map<String, Object>> result = new ArrayList<>();
        for (Performance perf : performances) {
            result.add(enrichPerformanceWithUser(perf));
        }
        
        return ResponseEntity.ok(result);
    }

    // ============= REQUEST MANAGEMENT =============

    @GetMapping("/requests")
    public ResponseEntity<List<Map<String, Object>>> getManagerRequests(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        String managerUserId = managerId;

        List<PortalRequest> requests = new ArrayList<>();
        if (!teamMemberIds.isEmpty()) {
            List<PortalRequest> teamRequests = portalRequestRepository.findByEmployeeIdInOrderByIdDesc(teamMemberIds)
                .stream()
                .filter(request -> request.getAssignedManagerId() == null
                    || request.getAssignedManagerId().isBlank()
                    || managerUserId.equals(request.getAssignedManagerId()))
                .collect(Collectors.toList());
            requests.addAll(teamRequests);
        }

        requests.addAll(portalRequestRepository.findByAssignedManagerIdOrderByIdDesc(managerUserId));

        Map<String, PortalRequest> unique = new LinkedHashMap<>();
        for (PortalRequest request : requests) {
            unique.putIfAbsent(request.getId(), request);
        }

        List<Map<String, Object>> result = unique.values().stream()
                .map(request -> {
                    Map<String, Object> item = new HashMap<>();
                    item.put("id", request.getId());
                    item.put("requestType", request.getType());
                    item.put("description", request.getDetails());
                    item.put("status", normalizeStatus(request.getStatus()));
                    item.put("createdAt", request.getCreatedAt());
                    item.put("attachmentUrl", request.getAttachmentUrl());
                    item.put("attachmentName", request.getAttachmentName());
                    item.put("assignedManagerId", request.getAssignedManagerId());
                    item.put("assignedEmployeeId", request.getAssignedEmployeeId());
                    item.put("taskId", request.getTaskId());
                    item.put("taskStatus", request.getTaskStatus());
                    item.put("taskComments", request.getTaskComments());
                    if (request.getAssignedEmployeeId() != null && !request.getAssignedEmployeeId().isBlank()) {
                        userRepository.findById(request.getAssignedEmployeeId()).ifPresent(assignedUser -> {
                            item.put("assignedEmployeeName", assignedUser.getName());
                        });
                    }
                    if (request.getTaskId() != null && !request.getTaskId().isBlank()) {
                        taskRecordRepository.findById(request.getTaskId()).ifPresent(task -> {
                            if (request.getTaskStatus() == null || request.getTaskStatus().isBlank()) {
                                item.put("taskStatus", task.getStatus());
                            }
                            if (request.getTaskComments() == null || request.getTaskComments().isBlank()) {
                                item.put("taskComments", task.getComments());
                            }
                        });
                    }
                    userRepository.findById(request.getEmployeeId()).ifPresent(user -> {
                        item.put("employeeName", user.getName());
                    });
                    return item;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

        @PutMapping("/requests/{requestId}/forward")
        public ResponseEntity<Map<String, String>> forwardRequest(
            Authentication authentication,
            @PathVariable String requestId,
            @RequestBody Map<String, String> payload
        ) {
        String managerId = getUserIdFromAuth(authentication);
        PortalRequest request = portalRequestRepository.findById(requestId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));

        validateTeamAccess(managerId, request.getEmployeeId());

        String departmentId = payload.getOrDefault("departmentId", "");
        if (departmentId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Department is required for forwarding.");
        }

        com.worksphere.entity.Department department = departmentRepository.findById(departmentId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));

        String targetManagerUserId = resolveManagerUserId(department.getManagerId());
        if (targetManagerUserId == null || targetManagerUserId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Target department has no manager assigned.");
        }

        request.setAssignedManagerId(targetManagerUserId);
        request.setStatus("Forwarded");
        portalRequestRepository.save(request);
        createNotification(targetManagerUserId, "REQUEST_FORWARDED", "A request has been forwarded to you.");

        return ResponseEntity.ok(Map.of("message", "Request forwarded", "requestId", requestId));
        }

        @PutMapping("/requests/{requestId}/assign")
        public ResponseEntity<Map<String, String>> assignRequestToEmployee(
            Authentication authentication,
            @PathVariable String requestId,
            @RequestBody Map<String, String> payload
        ) {
        String managerId = getUserIdFromAuth(authentication);
        PortalRequest request = portalRequestRepository.findById(requestId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));

        String employeeId = payload.getOrDefault("userId", "");
        if (employeeId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Employee is required for assignment.");
        }

        validateTeamAccess(managerId, employeeId);

        String title = payload.getOrDefault("title", "Request follow-up");
        String deadline = payload.getOrDefault("deadline", LocalDate.now().plusDays(3).toString());
        String priority = payload.getOrDefault("priority", "Medium");

        // Create new task from request details
        TaskRecord task = TaskRecord.builder()
            .employeeId(employeeId)
            .title(title)
            .details(request.getDetails())
            .deadline(deadline)
            .status("Pending")
            .comments("Assigned from request " + request.getId())
            .uploadUrl(request.getAttachmentUrl())
            .attachmentName(request.getAttachmentName())
            .build();
        TaskRecord savedTask = taskRecordRepository.save(task);
        
        // Validate task was saved successfully before linking to request
        if (savedTask == null || savedTask.getId() == null || savedTask.getId().isBlank()) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to create task");
        }

        String assignedEmployeeName = userRepository.findById(employeeId)
            .map(User::getName)
            .orElse(null);

        // Link request to task - this is the ONLY way to sync task updates back to request
        request.setAssignedEmployeeId(employeeId);
        request.setAssignedEmployeeName(assignedEmployeeName);
        request.setAssignedManagerId(managerId);
        request.setStatus("Assigned");
        request.setTaskId(savedTask.getId());  // CRITICAL: Link task to request for sync
        request.setTaskStatus(savedTask.getStatus());
        request.setTaskComments(savedTask.getComments());
        
        PortalRequest savedRequest = portalRequestRepository.save(request);
        createNotification(employeeId, "TASK_ASSIGNED", "A request task has been assigned to you.");

        return ResponseEntity.ok(Map.of("message", "Request assigned", "requestId", requestId));
        }

        @GetMapping("/departments")
        public ResponseEntity<List<Map<String, Object>>> getManagerDepartments(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        String companyId = resolveCompanyId(managerId);

        List<com.worksphere.entity.Department> departments = companyId == null
            ? departmentRepository.findAll()
            : departmentRepository.findByCompanyIdOrderByNameAsc(companyId);

        List<Map<String, Object>> result = departments.stream()
            .map(dept -> {
                Map<String, Object> item = new HashMap<>();
                item.put("id", dept.getId());
                item.put("name", dept.getName());
                item.put("managerId", dept.getManagerId());
                return item;
            })
            .collect(Collectors.toList());

        return ResponseEntity.ok(result);
        }

    @PutMapping("/requests/{requestId}/approve")
    public ResponseEntity<Map<String, String>> approveManagerRequest(
            Authentication authentication,
            @PathVariable String requestId,
            @RequestBody(required = false) Map<String, String> body) {
        return updateManagerRequest(authentication, requestId, "Approved", body);
    }

    @PutMapping("/requests/{requestId}/reject")
    public ResponseEntity<Map<String, String>> rejectManagerRequest(
            Authentication authentication,
            @PathVariable String requestId,
            @RequestBody(required = false) Map<String, String> body) {
        return updateManagerRequest(authentication, requestId, "Rejected", body);
    }

    // ============= ANNOUNCEMENTS =============

    @GetMapping("/announcements")
    public ResponseEntity<List<Map<String, Object>>> getManagerAnnouncements(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        String companyId = resolveCompanyId(managerId);

        List<AnnouncementRecord> announcements = companyId == null
                ? announcementRecordRepository.findAll()
                : announcementRecordRepository.findByCompanyIdOrderByPostedAtDesc(companyId);

        List<Map<String, Object>> result = announcements.stream()
                .map(item -> {
                    Map<String, Object> mapped = new HashMap<>();
                    mapped.put("id", item.getId());
                    mapped.put("title", item.getTitle());
                    mapped.put("message", item.getMessage());
                    mapped.put("category", item.getCategory());
                    mapped.put("createdAt", item.getPostedAt());
                    mapped.put("postedById", item.getPostedById());
                    mapped.put("postedByRole", item.getPostedByRole() == null || item.getPostedByRole().isBlank() ? "ADMIN" : item.getPostedByRole());
                    return mapped;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PostMapping("/announcements")
    public ResponseEntity<AnnouncementRecord> createManagerAnnouncement(
            Authentication authentication,
            @RequestBody Map<String, String> payload) {
        String managerId = getUserIdFromAuth(authentication);
        String companyId = resolveCompanyId(managerId);

        AnnouncementRecord announcement = AnnouncementRecord.builder()
                .companyId(companyId)
                .title(payload.getOrDefault("title", "Announcement"))
                .category(payload.getOrDefault("category", "General"))
                .message(payload.getOrDefault("message", ""))
            .postedById(managerId)
            .postedByRole("MANAGER")
                .postedAt(LocalDateTime.now().toString())
                .build();

        AnnouncementRecord saved = announcementRecordRepository.save(announcement);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ============= MESSAGES =============

    @GetMapping("/messages")
    public ResponseEntity<List<Map<String, Object>>> getManagerMessages(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> managerIdentifiers = resolveManagerMessageIdentifiers(managerId);
        List<MessageRecord> messages = messageRecordRepository.findBySenderIdInOrReceiverIdInOrderBySentAtDesc(managerIdentifiers, managerIdentifiers);

        List<Map<String, Object>> result = messages.stream().map(message -> {
            Map<String, Object> item = new HashMap<>();
            item.put("id", message.getId());
            item.put("channel", "Internal");
            item.put("sender", message.getSenderId());
            item.put("subject", message.getSubject());
            item.put("message", message.getMessage());
            item.put("createdAt", message.getSentAt());
            return item;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PostMapping("/messages/send")
    public ResponseEntity<MessageRecord> sendManagerMessage(
            Authentication authentication,
            @RequestBody Map<String, String> payload) {
        String managerId = getUserIdFromAuth(authentication);
        String receiverId = payload.getOrDefault("receiver", payload.getOrDefault("receiverId", ""));
        
        if (receiverId == null || receiverId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "receiverId is required");
        }
        
        // Manager can send to: team members OR admin
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        boolean isTeamMember = teamMemberIds.contains(receiverId);
        
        // Check if receiver is admin (simplified check - admin users typically have "admin" in email or specific role)
        Optional<User> receiverUser = userRepository.findById(receiverId);
        boolean isAdminRole = receiverUser.isPresent() && 
                receiverUser.map(User::getRoleId)
                        .flatMap(roleRepository::findById)
                        .map(Role::getName)
                        .map(roleName -> roleName != null && roleName.equalsIgnoreCase("ADMIN"))
                        .orElse(false);
        
        if (!isTeamMember && !isAdminRole) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only send messages to your team members or admin");
        }

        MessageRecord message = MessageRecord.builder()
                .companyId(resolveCompanyId(managerId))
                .senderId(managerId)
                .receiverId(receiverId)
                .subject(payload.getOrDefault("subject", ""))
                .message(payload.getOrDefault("message", ""))
                .sentAt(LocalDateTime.now().toString())
                .build();

        MessageRecord saved = messageRecordRepository.save(message);
        
        // Create notification for receiver
        String messagePreview = (payload.getOrDefault("subject", "").length() > 50 ? 
                payload.getOrDefault("subject", "").substring(0, 50) + "..." : 
                payload.getOrDefault("subject", ""));
        createNotification(receiverId, "MESSAGE_RECEIVED", "New message from manager: " + messagePreview);
        
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ============= DOCUMENTS =============

    @GetMapping("/documents")
    public ResponseEntity<List<Map<String, Object>>> getManagerDocuments(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);

        if (teamMemberIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        List<DocumentRecord> documents = documentRecordRepository.findByEmployeeIdInOrderByIdDesc(teamMemberIds);
        List<Map<String, Object>> result = documents.stream().map(document -> {
            Map<String, Object> item = new HashMap<>();
            item.put("id", document.getId());
            item.put("employeeId", document.getEmployeeId());
            item.put("employeeName", userRepository.findById(document.getEmployeeId()).map(User::getName).orElse("Unknown"));
            item.put("documentName", document.getName());
            item.put("documentType", document.getType());
            item.put("uploadedDate", document.getId());
            return item;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    // ============= REPORTS =============

    @GetMapping("/reports/attendance")
    public ResponseEntity<List<Map<String, Object>>> getManagerAttendanceReport(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);

        if (teamMemberIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        List<Attendance> records = teamMemberIds.stream()
                .flatMap(userId -> attendanceRepository.findByUserId(userId).stream())
                .sorted(Comparator.comparing(Attendance::getDate, Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());

        List<Map<String, Object>> result = records.stream().map(record -> {
            Map<String, Object> item = new HashMap<>();
            item.put("date", record.getDate());
            item.put("hoursWorked", record.getWorkHours() == null ? "0" : record.getWorkHours());
            item.put("status", record.getStatus());
            return item;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @GetMapping("/reports/tasks")
    public ResponseEntity<Map<String, Object>> getManagerTasksReport(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);

        List<Task> tasks = teamMemberIds.stream()
                .flatMap(userId -> taskRepository.findByUserId(userId).stream())
                .collect(Collectors.toList());

        long completed = tasks.stream().filter(task -> "Completed".equalsIgnoreCase(task.getStatus())).count();
        long pending = tasks.stream().filter(task -> !"Completed".equalsIgnoreCase(task.getStatus())).count();

        Map<String, Object> result = new HashMap<>();
        result.put("totalTasks", tasks.size());
        result.put("completed", completed);
        result.put("pending", pending);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/reports/performance")
    public ResponseEntity<List<Map<String, Object>>> getManagerPerformanceReport(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);

        List<Performance> performances = teamMemberIds.stream()
                .flatMap(userId -> performanceRepository.findByUserId(userId).stream())
                .collect(Collectors.toList());

        List<Map<String, Object>> result = performances.stream().map(performance -> {
            Map<String, Object> item = new HashMap<>();
            item.put("id", performance.getId());
            item.put("employeeName", userRepository.findById(performance.getUserId()).map(User::getName).orElse("Unknown"));
            item.put("score", performance.getScore());
            item.put("period", performance.getPeriod());
            return item;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PostMapping("/performance/review")
    public ResponseEntity<Performance> createPerformanceReview(
            Authentication authentication,
            @RequestBody Map<String, Object> request) {
        
        String managerId = getUserIdFromAuth(authentication);
        String userId = toSafeString(request.get("userId"));
        if (userId.isBlank()) {
            userId = toSafeString(request.get("employeeId"));
        }
        if (userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "userId is required");
        }
        validateTeamAccess(managerId, userId);
        
        Performance performance = new Performance();
        performance.setUserId(userId);
        performance.setPeriod(toSafeString(request.get("period")));
        performance.setScore(readInteger(request, "score"));
        performance.setGoalsAchieved(readInteger(request, "goalsAchieved"));
        performance.setManagerRating(readDouble(request, "managerRating"));
        performance.setFeedback(toSafeString(request.get("feedback")));
        performance.setReviewDate(LocalDate.now());

        if (performance.getScore() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "score is required");
        }
        if (performance.getScore() < 0 || performance.getScore() > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "score must be between 0 and 100");
        }
        if (performance.getManagerRating() != null && (performance.getManagerRating() < 0 || performance.getManagerRating() > 5)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "managerRating must be between 0 and 5");
        }
        
        Performance saved = performanceRepository.save(performance);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @PutMapping("/performance/{performanceId}")
    public ResponseEntity<Performance> updatePerformanceReview(
            Authentication authentication,
            @PathVariable String performanceId,
            @RequestBody Map<String, Object> updates) {
        
        String managerId = getUserIdFromAuth(authentication);
        Performance performance = performanceRepository.findById(performanceId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Performance review not found"));
        
        validateTeamAccess(managerId, performance.getUserId());
        
        if (updates.containsKey("score")) {
            Integer score = readInteger(updates, "score");
            if (score != null && (score < 0 || score > 100)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "score must be between 0 and 100");
            }
            performance.setScore(score);
        }
        if (updates.containsKey("goalsAchieved")) {
            performance.setGoalsAchieved(readInteger(updates, "goalsAchieved"));
        }
        if (updates.containsKey("managerRating")) {
            Double rating = readDouble(updates, "managerRating");
            if (rating != null && (rating < 0 || rating > 5)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "managerRating must be between 0 and 5");
            }
            performance.setManagerRating(rating);
        }
        if (updates.containsKey("feedback")) performance.setFeedback(toSafeString(updates.get("feedback")));
        
        Performance saved = performanceRepository.save(performance);
        return ResponseEntity.ok(saved);
    }

    // ============= PAYROLL OVERVIEW =============
    
    @GetMapping("/payroll/team")
    public ResponseEntity<List<Map<String, Object>>> getTeamPayroll(
            Authentication authentication,
            @RequestParam(required = false) String month) {
        
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        
        if (teamMemberIds.isEmpty()) {
            return ResponseEntity.ok(List.of());
        }

        String monthKey = payrollComputationService.normalizeMonth(month);
        if (monthKey == null) {
            monthKey = YearMonth.now().toString();
        }
        final String resolvedMonthKey = monthKey;

        Map<String, Payroll> legacyByUser = payrollRepository.findByUserIdInAndMonth(teamMemberIds, resolvedMonthKey).stream()
                .filter(payroll -> payroll.getUserId() != null && !payroll.getUserId().isBlank())
                .collect(Collectors.toMap(Payroll::getUserId, payroll -> payroll, (left, right) -> left));

        Map<String, PayrollRecord> recordByUser = payrollRecordRepository.findByEmployeeIdInOrderByMonthDesc(teamMemberIds).stream()
            .filter(item -> resolvedMonthKey.equals(payrollComputationService.normalizeMonth(item.getMonth())))
                .filter(item -> item.getEmployeeId() != null && !item.getEmployeeId().isBlank())
                .collect(Collectors.toMap(PayrollRecord::getEmployeeId, item -> item, (left, right) -> left));

        List<Map<String, Object>> result = new ArrayList<>();
        for (String userId : teamMemberIds) {
            Payroll payroll = legacyByUser.get(userId);
            PayrollRecord payrollRecord = recordByUser.get(userId);

            double baseGross = payroll != null && payroll.getGrossSalary() != null && payroll.getGrossSalary() > 0
                    ? payroll.getGrossSalary()
                    : (payrollRecord != null && payrollRecord.getGrossSalary() != null && payrollRecord.getGrossSalary() > 0
                    ? payrollRecord.getGrossSalary()
                    : resolveTeamBaseGross(userId));

            PayrollComputationService.MonthlyPayrollSnapshot snapshot =
                    payrollComputationService.calculateSnapshot(userId, resolvedMonthKey, baseGross);

                result.add(buildManagerPayrollRow(userId, resolvedMonthKey, payroll, payrollRecord, snapshot));
        }

        result.sort(Comparator
                .comparing((Map<String, Object> row) -> String.valueOf(row.getOrDefault("month", "")), Comparator.reverseOrder())
                .thenComparing(row -> String.valueOf(row.getOrDefault("employeeName", ""))));
        
        return ResponseEntity.ok(result);
    }

    // ============= DASHBOARD STATS =============
    
    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats(Authentication authentication) {
        String managerId = getUserIdFromAuth(authentication);
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalTeam", teamMemberIds.size());
        
        // Today's attendance
        LocalDate today = LocalDate.now();
        List<Attendance> todayAttendances = attendanceRepository.findByUserIdInAndDate(teamMemberIds, today);
        long present = todayAttendances.stream().filter(a -> "Present".equals(a.getStatus())).count();
        stats.put("presentToday", present);
        stats.put("absentToday", teamMemberIds.size() - todayAttendances.size());
        
        // Pending leaves
        long pendingLeaves = leaveRepository.findByUserIdInAndStatus(teamMemberIds, "Pending").size();
        stats.put("pendingLeaves", pendingLeaves);
        
        // Active tasks
        List<Task> allTasks = teamMemberIds.stream()
                .flatMap(userId -> taskRepository.findByUserId(userId).stream())
                .collect(Collectors.toList());
        long activeTasks = allTasks.stream()
                .filter(t -> !"Completed".equals(t.getStatus()))
                .count();
        stats.put("activeTasks", activeTasks);
        stats.put("totalTasks", allTasks.size());
        
        // Average performance
        List<Performance> recentPerf = teamMemberIds.stream()
                .flatMap(userId -> performanceRepository.findByUserId(userId).stream())
                .collect(Collectors.toList());
        double avgScore = recentPerf.isEmpty() ? 0 : 
                recentPerf.stream().mapToInt(Performance::getScore).average().orElse(0);
        stats.put("avgPerformanceScore", Math.round(avgScore));

        String month = YearMonth.now().toString();
        Map<String, Double> monthlyNetByUser = new HashMap<>();

        List<Payroll> modelPayrolls = payrollRepository.findByUserIdInAndMonth(teamMemberIds, month);
        for (Payroll payroll : modelPayrolls) {
            if (payroll.getUserId() == null || payroll.getUserId().isBlank()) {
                continue;
            }
            monthlyNetByUser.merge(payroll.getUserId(), payroll.getNetSalary() == null ? 0.0 : payroll.getNetSalary(), Math::max);
        }

        List<PayrollRecord> recordPayrolls = payrollRecordRepository.findByEmployeeIdInOrderByMonthDesc(teamMemberIds).stream()
                .filter(item -> month.equals(normalizeMonth(item.getMonth())))
                .toList();
        for (PayrollRecord payrollRecord : recordPayrolls) {
            if (payrollRecord.getEmployeeId() == null || payrollRecord.getEmployeeId().isBlank()) {
                continue;
            }
            monthlyNetByUser.merge(payrollRecord.getEmployeeId(), payrollRecord.getNetSalary() == null ? 0.0 : payrollRecord.getNetSalary(), Math::max);
        }

        double teamPayrollThisMonth = 0.0;
        int payrollPendingCount = 0;
        double teamAttendanceDays = 0.0;
        double teamApprovedLeaveDays = 0.0;
        double teamLeaveDeductions = 0.0;

        for (String userId : teamMemberIds) {
            PayrollComputationService.MonthlyPayrollSnapshot snapshot =
                    payrollComputationService.calculateSnapshot(userId, month, resolveTeamBaseGross(userId));

            teamAttendanceDays += snapshot.getPresentDays();
            teamApprovedLeaveDays += snapshot.getApprovedLeaveDays();
            teamLeaveDeductions += snapshot.getLeaveDeduction();

            Double savedNet = monthlyNetByUser.get(userId);
            if (savedNet != null && savedNet > 0) {
                teamPayrollThisMonth += savedNet;
                continue;
            }
            payrollPendingCount++;
            teamPayrollThisMonth += snapshot.getNetSalary();
        }

        stats.put("teamPayrollThisMonth", roundCurrency(teamPayrollThisMonth));
        stats.put("payrollPendingCount", payrollPendingCount);
        stats.put("payrollMonth", month);
        stats.put("teamAttendanceDays", roundCurrency(teamAttendanceDays));
        stats.put("teamApprovedLeaveDays", roundCurrency(teamApprovedLeaveDays));
        stats.put("teamLeaveDeductions", roundCurrency(teamLeaveDeductions));
        stats.put("payrollRunStatus", payrollComputationService.isMonthClosed(YearMonth.parse(month))
                ? (payrollPendingCount == 0 ? "Completed" : "Pending Finalization")
                : "Projected");
        
        return ResponseEntity.ok(stats);
    }

    // ============= HELPER METHODS =============
    
    private String getUserIdFromAuth(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .map(User::getId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private List<String> resolveManagerMessageIdentifiers(String managerId) {
        Set<String> identifiers = new LinkedHashSet<>();
        addIdentifier(identifiers, managerId);

        userRepository.findById(managerId).ifPresent(managerUser -> {
            addIdentifier(identifiers, managerUser.getEmail());

            managerRecordRepository.findByManagerId(managerUser.getId()).ifPresent(record -> {
                addIdentifier(identifiers, record.getId());
                addIdentifier(identifiers, record.getManagerId());
                addIdentifier(identifiers, record.getEmail());
            });

            if (managerUser.getEmail() != null && !managerUser.getEmail().isBlank()) {
                managerRecordRepository.findByEmailIgnoreCase(managerUser.getEmail()).ifPresent(record -> {
                    addIdentifier(identifiers, record.getId());
                    addIdentifier(identifiers, record.getManagerId());
                    addIdentifier(identifiers, record.getEmail());
                });
            }
        });

        return new ArrayList<>(identifiers);
    }

    private List<String> getTeamMemberIds(String managerId) {
        User managerUser = userRepository.findById(managerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
        Set<String> teamMemberIds = new LinkedHashSet<>();

        Set<String> managerIdentifiers = resolveManagerIdentifiers(managerUser);

        List<String> managedDeptIds = resolveManagedDepartmentIds(managerUser);
        if (!managedDeptIds.isEmpty()) {
            userRepository.findAll().stream()
                    .filter(user -> managedDeptIds.contains(user.getDepartmentId()))
                    .map(User::getId)
                    .forEach(teamMemberIds::add);
        }

        managerIdentifiers.stream()
                .map(employeeRecordRepository::findByManagerIdOrderByNameAsc)
                .forEach(records -> records.stream()
                        .map(this::resolveEmployeeUserId)
                        .filter(Objects::nonNull)
                        .forEach(teamMemberIds::add));

        managerRecordRepository.findByManagerId(managerUser.getId())
                .ifPresent(record -> {
                    if (record.getTeamMemberIds() != null) {
                        teamMemberIds.addAll(record.getTeamMemberIds());
                    }
                });

        if (managerUser.getEmail() != null && !managerUser.getEmail().isBlank()) {
            managerRecordRepository.findByEmailIgnoreCase(managerUser.getEmail())
                    .ifPresent(record -> {
                        if (record.getTeamMemberIds() != null) {
                            teamMemberIds.addAll(record.getTeamMemberIds());
                        }
                    });
        }

        return userRepository.findAll().stream()
                .filter(user -> teamMemberIds.contains(user.getId()))
                .filter(user -> !managerId.equals(user.getId()))
                .filter(user -> "EMPLOYEE".equalsIgnoreCase(toSafeString(user.getRoleId())))
                .map(User::getId)
                .collect(Collectors.toList());
    }

    private Set<String> resolveManagerIdentifiers(User managerUser) {
        Set<String> identifiers = new LinkedHashSet<>();
        addIdentifier(identifiers, managerUser.getId());
        addIdentifier(identifiers, managerUser.getEmail());

        managerRecordRepository.findByManagerId(managerUser.getId())
                .ifPresent(record -> {
                    addIdentifier(identifiers, record.getId());
                    addIdentifier(identifiers, record.getManagerId());
                    addIdentifier(identifiers, record.getEmail());
                });

        if (managerUser.getEmail() != null && !managerUser.getEmail().isBlank()) {
            managerRecordRepository.findByEmailIgnoreCase(managerUser.getEmail())
                    .ifPresent(record -> {
                        addIdentifier(identifiers, record.getId());
                        addIdentifier(identifiers, record.getManagerId());
                        addIdentifier(identifiers, record.getEmail());
                    });
        }

        return identifiers;
    }

    private List<String> resolveManagedDepartmentIds(User managerUser) {
        Set<String> identifiers = new HashSet<>();
        addIdentifier(identifiers, managerUser.getId());
        addIdentifier(identifiers, managerUser.getEmail());

        if (managerUser.getEmail() != null) {
            managerRecordRepository.findByEmailIgnoreCase(managerUser.getEmail())
                    .ifPresent(record -> {
                        addIdentifier(identifiers, record.getId());
                        addIdentifier(identifiers, record.getManagerId());
                        addIdentifier(identifiers, record.getEmail());
                    });
        }

        managerRecordRepository.findByManagerId(managerUser.getId())
                .ifPresent(record -> {
                    addIdentifier(identifiers, record.getId());
                    addIdentifier(identifiers, record.getManagerId());
                    addIdentifier(identifiers, record.getEmail());
                });

        return departmentRepository.findAll().stream()
                .filter(dept -> matchesIdentifier(dept.getManagerId(), identifiers))
                .map(com.worksphere.entity.Department::getId)
                .collect(Collectors.toList());
    }

    private Optional<ManagerRecord> resolveManagerRecord(User managerUser) {
        if (managerUser.getEmail() != null && !managerUser.getEmail().isBlank()) {
            Optional<ManagerRecord> byEmail = managerRecordRepository.findByEmailIgnoreCase(managerUser.getEmail());
            if (byEmail.isPresent()) {
                return byEmail;
            }
        }
        return managerRecordRepository.findByManagerId(managerUser.getId());
    }

    private Optional<com.worksphere.entity.Department> resolveAssignedDepartment(User managerUser) {
        List<String> managedDeptIds = resolveManagedDepartmentIds(managerUser);
        if (!managedDeptIds.isEmpty()) {
            Optional<com.worksphere.entity.Department> mappedDepartment = departmentRepository.findById(managedDeptIds.get(0));
            if (mappedDepartment.isPresent()) {
                return mappedDepartment;
            }
        }

        Optional<ManagerRecord> managerRecord = resolveManagerRecord(managerUser);
        if (managerRecord.isPresent()) {
            String assignedDepartment = toSafeString(managerRecord.get().getDepartment());
            if (!assignedDepartment.isBlank()) {
                Optional<com.worksphere.entity.Department> byId = departmentRepository.findById(assignedDepartment);
                if (byId.isPresent()) {
                    return byId;
                }
                return departmentRepository.findAll().stream()
                        .filter(department -> department.getName() != null && department.getName().equalsIgnoreCase(assignedDepartment))
                        .findFirst();
            }
        }

        String managerDepartmentId = toSafeString(managerUser.getDepartmentId());
        if (!managerDepartmentId.isBlank()) {
            return departmentRepository.findById(managerDepartmentId);
        }

        return Optional.empty();
    }

    private String resolveEmployeeUserId(EmployeeRecord employeeRecord) {
        if (employeeRecord == null) {
            return null;
        }
        if (employeeRecord.getEmployeeId() != null && !employeeRecord.getEmployeeId().isBlank()) {
            return employeeRecord.getEmployeeId();
        }
        if (employeeRecord.getEmail() != null && !employeeRecord.getEmail().isBlank()) {
            return userRepository.findByEmail(normalizeEmail(employeeRecord.getEmail()))
                    .map(User::getId)
                    .orElse(null);
        }
        return null;
    }

    private String toSafeString(Object value) {
        return value == null ? "" : String.valueOf(value).trim();
    }

    private Integer readInteger(Map<String, Object> source, String key) {
        Object value = source.get(key);
        if (value == null) return null;
        if (value instanceof Number number) {
            return number.intValue();
        }
        String raw = toSafeString(value);
        if (raw.isBlank()) return null;
        try {
            return Integer.parseInt(raw);
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, key + " must be a number");
        }
    }

    private Double readDouble(Map<String, Object> source, String key) {
        Object value = source.get(key);
        if (value == null) return null;
        if (value instanceof Number number) {
            return number.doubleValue();
        }
        String raw = toSafeString(value);
        if (raw.isBlank()) return null;
        try {
            return Double.parseDouble(raw);
        } catch (NumberFormatException ex) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, key + " must be a number");
        }
    }

    private String normalizeEmail(Object value) {
        return toSafeString(value).toLowerCase(Locale.ROOT);
    }

    private void addIdentifier(Set<String> identifiers, String value) {
        if (value == null || value.isBlank()) {
            return;
        }
        identifiers.add(value);
        identifiers.add(value.trim().toLowerCase());
    }

    private boolean matchesIdentifier(String value, Set<String> identifiers) {
        if (value == null || value.isBlank()) {
            return false;
        }
        return identifiers.contains(value) || identifiers.contains(value.trim().toLowerCase());
    }

    private void validateTeamAccess(String managerId, String userId) {
        List<String> teamMemberIds = getTeamMemberIds(managerId);
        if (!teamMemberIds.contains(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied: User is not in your team");
        }
    }

    private Map<String, Object> enrichLeaveWithUser(Leave leave) {
        Map<String, Object> data = new HashMap<>();
        data.put("id", leave.getId());
        data.put("userId", leave.getUserId());
        data.put("type", leave.getType());
        data.put("fromDate", leave.getFromDate());
        data.put("toDate", leave.getToDate());
        data.put("days", leave.getDays());
        data.put("reason", leave.getReason());
        data.put("status", leave.getStatus());
        data.put("appliedDate", leave.getAppliedDate());
        data.put("approverComments", leave.getApproverComments());
        
        userRepository.findById(leave.getUserId()).ifPresent(user -> {
            data.put("employeeName", user.getName());
            data.put("employeeEmail", user.getEmail());
        });
        
        return data;
    }

    private String resolveManagerUserId(String managerIdentifier) {
        if (managerIdentifier == null || managerIdentifier.isBlank()) {
            return null;
        }

        Optional<User> directUser = userRepository.findById(managerIdentifier);
        if (directUser.isPresent()) {
            return directUser.get().getId();
        }

        Optional<ManagerRecord> record = managerRecordRepository.findById(managerIdentifier)
                .or(() -> managerRecordRepository.findByManagerId(managerIdentifier))
                .or(() -> managerRecordRepository.findByEmailIgnoreCase(managerIdentifier));

        if (record.isPresent()) {
            String email = record.get().getEmail();
            if (email != null && !email.isBlank()) {
                return userRepository.findByEmail(email).map(User::getId).orElse(null);
            }
        }

        return userRepository.findByEmail(managerIdentifier).map(User::getId).orElse(null);
    }

    private Map<String, Object> enrichTaskWithUser(Task task) {
        Map<String, Object> data = new HashMap<>();
        data.put("id", task.getId());
        data.put("title", task.getTitle());
        data.put("description", task.getDescription());
        data.put("userId", task.getUserId());
        data.put("assignedBy", task.getAssignedBy());
        data.put("deadline", task.getDeadline());
        data.put("status", task.getStatus());
        data.put("priority", task.getPriority());
        
        userRepository.findById(task.getUserId()).ifPresent(user -> {
            data.put("employeeName", user.getName());
        });
        
        return data;
    }

    private Map<String, Object> enrichTaskRecordWithUser(TaskRecord task) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", task.getId());
        data.put("title", task.getTitle());
        data.put("details", task.getDetails());
        data.put("description", task.getDetails());
        data.put("employeeId", task.getEmployeeId());
        data.put("userId", task.getEmployeeId());
        data.put("deadline", task.getDeadline());
        data.put("status", task.getStatus());
        data.put("priority", task.getPriority());
        data.put("lastUpdatedAt", task.getLastUpdatedAt());
        
        userRepository.findById(task.getEmployeeId()).ifPresent(user -> {
            data.put("employeeName", user.getName());
        });
        
        return data;
    }

    private Map<String, Object> enrichPerformanceWithUser(Performance perf) {
        Map<String, Object> data = new HashMap<>();
        data.put("id", perf.getId());
        data.put("userId", perf.getUserId());
        data.put("period", perf.getPeriod());
        data.put("score", perf.getScore());
        data.put("goalsAchieved", perf.getGoalsAchieved());
        data.put("managerRating", perf.getManagerRating());
        data.put("feedback", perf.getFeedback());
        data.put("reviewDate", perf.getReviewDate());
        
        userRepository.findById(perf.getUserId()).ifPresent(user -> {
            data.put("employeeName", user.getName());
        });
        
        return data;
    }

    private Map<String, Object> enrichPayrollWithUser(Payroll payroll) {
        Map<String, Object> data = new HashMap<>();
        data.put("id", payroll.getId());
        data.put("userId", payroll.getUserId());
        data.put("month", payroll.getMonth());
        data.put("grossSalary", payroll.getGrossSalary());
        data.put("netSalary", payroll.getNetSalary());
        data.put("taxDeductions", payroll.getTaxDeductions());
        data.put("bonuses", payroll.getBonuses());
        data.put("status", payroll.getStatus());
        data.put("paymentDate", payroll.getPaymentDate());
        
        userRepository.findById(payroll.getUserId()).ifPresent(user -> {
            data.put("employeeName", user.getName());
        });
        
        return data;
    }

        private Map<String, Object> buildManagerPayrollRow(
            String userId,
            String month,
            Payroll payroll,
            PayrollRecord payrollRecord,
            PayrollComputationService.MonthlyPayrollSnapshot snapshot
        ) {
        Map<String, Object> row = new HashMap<>();
        row.put("id", payroll != null ? payroll.getId() : (payrollRecord != null ? payrollRecord.getId() : "calculated-" + userId + "-" + month));
        row.put("userId", userId);
        row.put("month", month);
        row.put("grossSalary", payroll != null
            ? roundCurrency(payroll.getGrossSalary() == null ? snapshot.getGrossSalary() : payroll.getGrossSalary())
            : (payrollRecord != null
            ? roundCurrency(payrollRecord.getGrossSalary() == null ? snapshot.getGrossSalary() : payrollRecord.getGrossSalary())
            : snapshot.getGrossSalary()));
        row.put("netSalary", payroll != null
            ? roundCurrency(payroll.getNetSalary() == null ? snapshot.getNetSalary() : payroll.getNetSalary())
            : (payrollRecord != null
            ? roundCurrency(payrollRecord.getNetSalary() == null ? snapshot.getNetSalary() : payrollRecord.getNetSalary())
            : snapshot.getNetSalary()));
        row.put("taxDeductions", payroll != null
            ? roundCurrency(payroll.getTaxDeductions() == null ? snapshot.getTaxDeductions() : payroll.getTaxDeductions())
            : (payrollRecord != null
            ? roundCurrency(payrollRecord.getTax() == null ? snapshot.getTaxDeductions() : payrollRecord.getTax())
            : snapshot.getTaxDeductions()));

        double bonusValue = 0.0;
        if (payroll != null) {
            bonusValue = (payroll.getBonuses() == null ? 0.0 : payroll.getBonuses()) +
                (payroll.getIncentives() == null ? 0.0 : payroll.getIncentives());
        } else if (payrollRecord != null) {
            bonusValue = (payrollRecord.getBonus() == null ? 0.0 : payrollRecord.getBonus()) +
                (payrollRecord.getReimbursement() == null ? 0.0 : payrollRecord.getReimbursement());
        }
        row.put("bonuses", roundCurrency(bonusValue));
        row.put("attendanceDays", snapshot.getPresentDays());
        row.put("approvedLeaveDays", snapshot.getApprovedLeaveDays());
        row.put("absentDays", snapshot.getAbsentDays());
        row.put("workingDays", snapshot.getWorkingDays());
        row.put("leaveDeduction", snapshot.getLeaveDeduction());
        row.put("status", payroll != null
            ? (payroll.getStatus() == null ? snapshot.getStatus() : payroll.getStatus())
            : (payrollRecord != null ? "Processed" : snapshot.getStatus()));
        row.put("source", payroll != null ? "LEGACY" : (payrollRecord != null ? "RECORD" : "AUTO"));

        userRepository.findById(userId).ifPresent(user -> row.put("employeeName", user.getName()));
        return row;
        }

    private ResponseEntity<Map<String, String>> updateManagerRequest(
            Authentication authentication,
            String requestId,
            String status,
            Map<String, String> body
    ) {
        String managerId = getUserIdFromAuth(authentication);
        PortalRequest request = portalRequestRepository.findById(requestId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));

        validateTeamAccess(managerId, request.getEmployeeId());
        request.setStatus(status);
        portalRequestRepository.save(request);

        createNotification(
                request.getEmployeeId(),
                "REQUEST_" + status.toUpperCase(),
                "Your request has been " + status.toLowerCase() + "."
        );

        return ResponseEntity.ok(Map.of("message", "Request " + status.toLowerCase(), "requestId", requestId));
    }

    private void createNotification(String employeeId, String type, String message) {
        PortalNotification notification = PortalNotification.builder()
                .employeeId(employeeId)
                .type(type)
                .message(message)
                .createdAt(LocalDateTime.now().toString())
                .read(Boolean.FALSE)
                .build();
        portalNotificationRepository.save(notification);
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) return "Pending";
        String normalized = status.trim();
        if (normalized.equalsIgnoreCase("completed")) return "Completed";
        if (normalized.equalsIgnoreCase("approved")) return "Approved";
        if (normalized.equalsIgnoreCase("rejected")) return "Rejected";
        if (normalized.equalsIgnoreCase("forwarded")) return "Forwarded";
        if (normalized.equalsIgnoreCase("assigned")) return "Assigned";
        return "Pending";
    }

    private double resolveTeamBaseGross(String userId) {
        Optional<Double> modelGross = payrollRepository.findByUserIdOrderByMonthDesc(userId).stream()
                .map(Payroll::getGrossSalary)
                .filter(Objects::nonNull)
                .filter(value -> value > 0)
                .findFirst();
        if (modelGross.isPresent()) {
            return modelGross.get();
        }

        return payrollRecordRepository.findByEmployeeIdOrderByMonthDesc(userId).stream()
                .map(PayrollRecord::getGrossSalary)
                .filter(Objects::nonNull)
                .filter(value -> value > 0)
                .findFirst()
                .orElse(3000.0);
    }

    private String normalizeMonth(String monthRaw) {
        if (monthRaw == null || monthRaw.isBlank()) {
            return null;
        }
        String value = monthRaw.trim();
        if (value.matches("\\d{4}-\\d{2}$")) {
            return value;
        }
        if (value.matches("\\d{4}-\\d{2}-\\d{2}$")) {
            return value.substring(0, 7);
        }
        try {
            return YearMonth.parse(value).toString();
        } catch (Exception ignored) {
            return null;
        }
    }

    private double roundCurrency(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private String resolveDepartmentName(String departmentIdOrName) {
        if (departmentIdOrName == null || departmentIdOrName.isBlank()) {
            return null;
        }
        return departmentRepository.findById(departmentIdOrName)
                .map(com.worksphere.entity.Department::getName)
                .orElse(departmentIdOrName);
    }

    private String resolveCompanyId(String managerId) {
        return departmentRepository.findAll().stream()
            .filter(dept -> managerId.equals(dept.getManagerId()))
            .map(com.worksphere.entity.Department::getCompanyId)
            .filter(Objects::nonNull)
            .findFirst()
            .orElse(null);
    }
}
