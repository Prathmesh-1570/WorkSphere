package com.worksphere.controller.portal;

import com.worksphere.entity.AnnouncementRecord;
import com.worksphere.entity.AttendanceRecord;
import com.worksphere.entity.CompanyRecord;
import com.worksphere.entity.Department;
import com.worksphere.entity.DocumentRecord;
import com.worksphere.entity.EmployeeRecord;
import com.worksphere.entity.HolidayRecord;
import com.worksphere.entity.LeaveRecord;
import com.worksphere.entity.ManagerRecord;
import com.worksphere.entity.MessageRecord;
import com.worksphere.entity.PayrollRecord;
import com.worksphere.entity.PerformanceRecord;
import com.worksphere.entity.PermissionRecord;
import com.worksphere.entity.PortalNotification;
import com.worksphere.entity.PortalRequest;
import com.worksphere.entity.Role;
import com.worksphere.entity.SubscriptionRecord;
import com.worksphere.entity.TaskRecord;
import com.worksphere.model.Attendance;
import com.worksphere.model.Leave;
import com.worksphere.repository.AnnouncementRecordRepository;
import com.worksphere.repository.AttendanceRepository;
import com.worksphere.repository.AttendanceRecordRepository;
import com.worksphere.repository.CompanyRecordRepository;
import com.worksphere.repository.DepartmentRepository;
import com.worksphere.repository.DocumentRecordRepository;
import com.worksphere.repository.EmployeeRecordRepository;
import com.worksphere.repository.HolidayRecordRepository;
import com.worksphere.repository.LeaveRepository;
import com.worksphere.repository.LeaveRecordRepository;
import com.worksphere.repository.ManagerRecordRepository;
import com.worksphere.repository.MessageRecordRepository;
import com.worksphere.repository.PayrollRecordRepository;
import com.worksphere.repository.PerformanceRecordRepository;
import com.worksphere.repository.PermissionRecordRepository;
import com.worksphere.repository.PortalNotificationRepository;
import com.worksphere.repository.PortalRequestRepository;
import com.worksphere.repository.RoleRepository;
import com.worksphere.repository.SubscriptionRecordRepository;
import com.worksphere.repository.TaskRecordRepository;
import com.worksphere.repository.UserRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.DayOfWeek;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Locale;
import java.util.LinkedHashSet;
import java.util.HashSet;
import java.util.Set;
import java.util.Comparator;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminPortalController {

    private final EmployeeRecordRepository employeeRecordRepository;
    private final ManagerRecordRepository managerRecordRepository;
    private final DepartmentRepository departmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final AttendanceRecordRepository attendanceRecordRepository;
    private final LeaveRepository leaveRepository;
    private final LeaveRecordRepository leaveRecordRepository;
    private final PayrollRecordRepository payrollRecordRepository;
    private final TaskRecordRepository taskRecordRepository;
    private final PortalRequestRepository portalRequestRepository;
    private final DocumentRecordRepository documentRecordRepository;
    private final HolidayRecordRepository holidayRecordRepository;
    private final PerformanceRecordRepository performanceRecordRepository;
    private final AnnouncementRecordRepository announcementRecordRepository;
    private final MessageRecordRepository messageRecordRepository;
    private final PortalNotificationRepository portalNotificationRepository;
    private final SubscriptionRecordRepository subscriptionRecordRepository;
    private final RoleRepository roleRepository;
    private final PermissionRecordRepository permissionRecordRepository;
    private final CompanyRecordRepository companyRecordRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/employees")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public EmployeeRecord createEmployee(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody AdminEmployeePayload payload
    ) {
        requireAdmin(authorization, role, companyId);

        if (isBlank(payload.getName()) || isBlank(payload.getEmail()) || isBlank(payload.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name, email, and password are required.");
        }

        String normalizedEmail = normalizeEmail(payload.getEmail());
        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists.");
        }

        com.worksphere.entity.Department department = resolveDepartmentForCompany(payload.getDepartment(), companyId);
        if (department == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid department is required.");
        }

        ManagerRecord assignedManager = resolveManagerForEmployee(companyId, payload.getManagerId(), department);

        Boolean active = payload.getActive() == null ? Boolean.TRUE : payload.getActive();

        com.worksphere.entity.User user = com.worksphere.entity.User.builder()
            .name(payload.getName())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(payload.getPassword()))
                .roleId("EMPLOYEE")
            .departmentId(department.getId())
            .status(Boolean.FALSE.equals(active) ? "INACTIVE" : "ACTIVE")
                .build();
        com.worksphere.entity.User savedUser = userRepository.save(user);

        EmployeeRecord employee = EmployeeRecord.builder()
            .companyId(companyId)
            .employeeId(savedUser.getId())
            .name(payload.getName())
            .email(normalizedEmail)
            .role("EMPLOYEE")
            .managerId(assignedManager == null ? null : assignedManager.getId())
            .department(department.getName())
            .active(active)
            .build();

        EmployeeRecord saved = employeeRecordRepository.save(employee);

        addEmployeeToManagerTeam(assignedManager, savedUser.getId());

        return saved;
    }

    @GetMapping("/employees")
    public List<EmployeeRecord> getEmployees(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return employeeRecordRepository.findByCompanyIdOrderByNameAsc(companyId);
    }

    @PutMapping("/employees/{id}")
    public EmployeeRecord updateEmployee(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id,
            @RequestBody AdminEmployeePayload payload
    ) {
        requireAdmin(authorization, role, companyId);
        EmployeeRecord existing = employeeRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found"));
        if (!companyId.equals(existing.getCompanyId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Data isolation rule violation.");
        }

        String oldEmail = existing.getEmail();
        String previousManagerId = existing.getManagerId();
        String previousEmployeeUserId = resolveEmployeeUserId(existing);
        com.worksphere.entity.Department resolvedDepartment = null;
        if (!isBlank(payload.getName())) existing.setName(payload.getName());
        if (!isBlank(payload.getEmail())) existing.setEmail(normalizeEmail(payload.getEmail()));
        if (payload.getDepartment() != null) {
            resolvedDepartment = resolveDepartmentForCompany(payload.getDepartment(), companyId);
            if (resolvedDepartment == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Valid department is required.");
            }
            existing.setDepartment(resolvedDepartment.getName());
        }
        if (payload.getManagerId() != null) {
            ManagerRecord assignedManager = resolveManagerForEmployee(companyId, payload.getManagerId(), resolvedDepartment);
            existing.setManagerId(assignedManager == null ? null : assignedManager.getId());
        }
        if (payload.getActive() != null) existing.setActive(payload.getActive());
        existing.setRole("EMPLOYEE");

        EmployeeRecord saved = employeeRecordRepository.save(existing);
        String syncDepartmentId = resolvedDepartment == null ? resolveDepartmentIdForEmployee(saved, companyId) : resolvedDepartment.getId();
        syncUserAccount(oldEmail, saved.getEmail(), saved.getName(), payload.getPassword(), "EMPLOYEE", syncDepartmentId, saved.getActive());

        String currentEmployeeUserId = resolveEmployeeUserId(saved);
        if (!Objects.equals(previousManagerId, saved.getManagerId()) && !isBlank(currentEmployeeUserId)) {
            removeEmployeeFromManagerTeam(previousManagerId, currentEmployeeUserId, companyId);
            ManagerRecord currentManager = resolveManagerForEmployee(companyId, saved.getManagerId(), null);
            addEmployeeToManagerTeam(currentManager, currentEmployeeUserId);
        }
        return saved;
    }

    @DeleteMapping("/employees/{id}")
    public Map<String, String> deleteEmployee(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id
    ) {
        requireAdmin(authorization, role, companyId);
        EmployeeRecord existing = employeeRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Employee not found"));
        if (!companyId.equals(existing.getCompanyId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Data isolation rule violation.");
        }
        String employeeUserId = resolveEmployeeUserId(existing);
        removeEmployeeFromManagerTeam(existing.getManagerId(), employeeUserId, companyId);
        employeeRecordRepository.deleteById(id);
        String employeeEmail = normalizeEmail(existing.getEmail());
        userRepository.findByEmail(employeeEmail).ifPresent(userRepository::delete);
        return Map.of("message", "Employee deleted");
    }

    @PostMapping("/managers")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public ManagerRecord createManager(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody AdminManagerPayload payload
    ) {
        requireAdmin(authorization, role, companyId);

        if (isBlank(payload.getName()) || isBlank(payload.getEmail()) || isBlank(payload.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name, email, and password are required.");
        }

        String normalizedEmail = normalizeEmail(payload.getEmail());
        if (userRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists.");
        }

        ManagerRecord manager = ManagerRecord.builder()
                .companyId(companyId)
                .name(payload.getName())
                .email(normalizedEmail)
                .department(payload.getDepartment())
                .active(payload.getActive() == null ? Boolean.TRUE : payload.getActive())
                .build();

        ManagerRecord saved = managerRecordRepository.save(manager);

        com.worksphere.entity.User user = com.worksphere.entity.User.builder()
                .name(saved.getName())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(payload.getPassword()))
                .roleId("MANAGER")
                .departmentId(saved.getDepartment())
                .status(Boolean.FALSE.equals(saved.getActive()) ? "INACTIVE" : "ACTIVE")
                .build();
        userRepository.save(user);

        return saved;
    }

    @GetMapping("/managers")
    public List<ManagerRecord> getManagers(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return managerRecordRepository.findByCompanyIdOrderByNameAsc(companyId);
    }

        @PutMapping("/managers/{id}")
        public ManagerRecord updateManager(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id,
            @RequestBody AdminManagerPayload payload
        ) {
        requireAdmin(authorization, role, companyId);
        ManagerRecord existing = managerRecordRepository.findByIdAndCompanyId(id, companyId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found"));

        String oldEmail = existing.getEmail();
        if (!isBlank(payload.getName())) existing.setName(payload.getName());
        if (!isBlank(payload.getEmail())) existing.setEmail(normalizeEmail(payload.getEmail()));
        if (payload.getDepartment() != null) existing.setDepartment(payload.getDepartment());
        if (payload.getActive() != null) existing.setActive(payload.getActive());

        ManagerRecord saved = managerRecordRepository.save(existing);
        syncUserAccount(oldEmail, saved.getEmail(), saved.getName(), payload.getPassword(), "MANAGER", saved.getDepartment(), saved.getActive());
        return saved;
        }

        @DeleteMapping("/managers/{id}")
        public Map<String, String> deleteManager(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id
        ) {
        requireAdmin(authorization, role, companyId);
        ManagerRecord existing = managerRecordRepository.findByIdAndCompanyId(id, companyId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found"));
        managerRecordRepository.deleteById(existing.getId());
        String managerEmail = normalizeEmail(existing.getEmail());
        userRepository.findByEmail(managerEmail).ifPresent(userRepository::delete);
        return Map.of("message", "Manager deleted");
        }

        @PutMapping("/managers/{id}/team")
        public ManagerRecord assignManagerTeam(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id,
            @RequestBody Map<String, List<String>> payload
        ) {
        requireAdmin(authorization, role, companyId);
        ManagerRecord existing = managerRecordRepository.findByIdAndCompanyId(id, companyId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Manager not found"));
        List<String> teamMemberIds = payload.getOrDefault("teamMemberIds", List.of())
            .stream()
            .filter(Objects::nonNull)
            .toList();
        existing.setTeamMemberIds(teamMemberIds);
        return managerRecordRepository.save(existing);
        }

    @PostMapping("/departments")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public Department createDepartment(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody Department payload
    ) {
        requireAdmin(authorization, role, companyId);
        payload.setCompanyId(companyId);
        return departmentRepository.save(payload);
    }

    @GetMapping("/departments")
    public List<Department> getDepartments(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return departmentRepository.findByCompanyIdOrderByNameAsc(companyId);
    }

    @PutMapping("/departments/{id}")
    public Department updateDepartment(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id,
            @RequestBody Department payload
    ) {
        requireAdmin(authorization, role, companyId);
        Department existing = departmentRepository.findByIdAndCompanyId(id, companyId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));
        
        String oldManagerId = existing.getManagerId();
        String newManagerId = payload.getManagerId();
        
        payload.setId(existing.getId());
        payload.setCompanyId(companyId);
        if (payload.getCreatedAt() == null) payload.setCreatedAt(existing.getCreatedAt());
        
        Department updated = departmentRepository.save(payload);
        
        // Auto-update manager's department if manager is assigned and not already assigned
        if (newManagerId != null && !newManagerId.isBlank() && !newManagerId.equals(oldManagerId)) {
            managerRecordRepository.findById(newManagerId).ifPresent(manager -> {
                // Update manager's department if not already set
                if (manager.getDepartment() == null || manager.getDepartment().isBlank()) {
                    manager.setDepartment(updated.getName());
                    managerRecordRepository.save(manager);
                }
            });
            
            // Auto-update all employees in this department to have the new manager
            employeeRecordRepository.findByCompanyIdAndDepartmentOrderByNameAsc(companyId, updated.getName()).forEach(employee -> {
                if (!newManagerId.equals(employee.getManagerId())) {
                    employee.setManagerId(newManagerId);
                    employeeRecordRepository.save(employee);
                }
            });
        }
        
        return updated;
    }

        @DeleteMapping("/departments/{id}")
        public Map<String, String> deleteDepartment(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id
        ) {
        requireAdmin(authorization, role, companyId);
        Department existing = departmentRepository.findByIdAndCompanyId(id, companyId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Department not found"));
        departmentRepository.deleteById(existing.getId());
        return Map.of("message", "Department deleted");
        }

    @PostMapping("/attendance/policy")
    public CompanyRecord saveAttendancePolicy(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody Map<String, Object> payload
    ) {
        requireAdmin(authorization, role, companyId);
        CompanyRecord company = companyRecordRepository.findByCompanyId(companyId)
                .orElse(CompanyRecord.builder().companyId(companyId).companyName("WorkSphere Company").build());
        company.setAttendanceRules(String.valueOf(payload));
        return companyRecordRepository.save(company);
    }

    @GetMapping("/attendance/policy")
    public CompanyRecord getAttendancePolicy(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return companyRecordRepository.findByCompanyId(companyId)
                .orElse(CompanyRecord.builder().companyId(companyId).companyName("WorkSphere Company").build());
    }

    @GetMapping("/attendance/report")
    public List<Map<String, Object>> attendanceReport(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            Authentication authentication
    ) {
        requireAdmin(authorization, role, companyId);
        Map<String, String> workforceAliasMap = resolveWorkforceAliasMap(companyId);
        appendCurrentAdminAlias(workforceAliasMap, authentication);
        List<String> workforceUserIds = workforceAliasMap.values().stream().distinct().toList();
        if (workforceUserIds.isEmpty()) {
            return List.of();
        }

        List<Attendance> records = attendanceRepository.findByUserIdIn(workforceUserIds);
        List<AttendanceRecord> attendanceRecords = attendanceRecordRepository
            .findByEmployeeIdInOrderByDateDesc(new ArrayList<>(workforceAliasMap.keySet()));

        Map<LocalDate, Set<String>> presentByDate = new HashMap<>();
        Map<LocalDate, Set<String>> lateByDate = new HashMap<>();
        Set<LocalDate> allDates = new HashSet<>();

        for (Attendance row : records) {
            LocalDate date = row.getDate();
            String userId = workforceAliasMap.getOrDefault(row.getUserId(), row.getUserId());
            if (date == null || userId == null || userId.isBlank()) {
                continue;
            }
            if (!workforceUserIds.contains(userId)) {
                continue;
            }

            String status = row.getStatus() == null ? "" : row.getStatus().trim().toLowerCase(Locale.ROOT);
            boolean countedAsPresent = status.equals("present") || status.equals("late");
            if (!countedAsPresent) {
                continue;
            }

            allDates.add(date);
            presentByDate.computeIfAbsent(date, key -> new HashSet<>()).add(userId);
            if (status.equals("late")) {
                lateByDate.computeIfAbsent(date, key -> new HashSet<>()).add(userId);
            }
        }

        for (AttendanceRecord row : attendanceRecords) {
            LocalDate date = row.getDate();
            String userId = workforceAliasMap.get(row.getEmployeeId());
            if (date == null || userId == null || userId.isBlank()) {
                continue;
            }

            allDates.add(date);
            presentByDate.computeIfAbsent(date, key -> new HashSet<>()).add(userId);
            if (Boolean.TRUE.equals(row.getLate())) {
                lateByDate.computeIfAbsent(date, key -> new HashSet<>()).add(userId);
            }
        }

        Map<LocalDate, Map<String, Object>> grouped = new HashMap<>();
        int teamSize = workforceUserIds.size();

        for (LocalDate date : allDates) {
            int present = presentByDate.getOrDefault(date, Set.of()).size();
            int late = lateByDate.getOrDefault(date, Set.of()).size();

            Map<String, Object> bucket = new HashMap<>();
            bucket.put("date", date.toString());
            bucket.put("present", present);
            bucket.put("late", Math.min(late, present));
            bucket.put("absent", Math.max(0, teamSize - present));
            grouped.put(date, bucket);
        }

        return grouped.entrySet().stream()
                .sorted(Map.Entry.<LocalDate, Map<String, Object>>comparingByKey().reversed())
                .map(Map.Entry::getValue)
                .toList();
    }

    @GetMapping("/attendance/logs")
    public List<Map<String, Object>> attendanceLogs(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            Authentication authentication
    ) {
        requireAdmin(authorization, role, companyId);

        Map<String, String> workforceAliasMap = resolveWorkforceAliasMap(companyId);
        appendCurrentAdminAlias(workforceAliasMap, authentication);

        List<String> workforceUserIds = workforceAliasMap.values().stream().distinct().toList();
        if (workforceUserIds.isEmpty()) {
            return List.of();
        }

        Map<String, com.worksphere.entity.User> userById = userRepository.findAll().stream()
                .filter(user -> workforceUserIds.contains(user.getId()))
                .collect(Collectors.toMap(com.worksphere.entity.User::getId, user -> user, (left, right) -> left));

        Map<String, Map<String, Object>> merged = new HashMap<>();

        List<Attendance> modelRows = attendanceRepository.findByUserIdIn(workforceUserIds);
        for (Attendance row : modelRows) {
            LocalDate date = row.getDate();
            String userId = workforceAliasMap.getOrDefault(row.getUserId(), row.getUserId());
            if (date == null || userId == null || userId.isBlank() || !workforceUserIds.contains(userId)) {
                continue;
            }

            String key = userId + "|" + date;
            Map<String, Object> target = merged.computeIfAbsent(key, value -> baseAttendanceLog(userById.get(userId), userId, date));
            target.put("status", normalizeStatusLabel(row.getStatus(), row.getCheckIn()));
            target.put("checkIn", row.getCheckIn() == null ? null : row.getCheckIn().toString());
            target.put("checkOut", row.getCheckOut() == null ? null : row.getCheckOut().toString());
            target.put("workHours", row.getWorkHours());
            target.put("source", "portal");
        }

        List<AttendanceRecord> recordRows = attendanceRecordRepository
                .findByEmployeeIdInOrderByDateDesc(new ArrayList<>(workforceAliasMap.keySet()));
        for (AttendanceRecord row : recordRows) {
            LocalDate date = row.getDate();
            String userId = workforceAliasMap.get(row.getEmployeeId());
            if (date == null || userId == null || userId.isBlank() || !workforceUserIds.contains(userId)) {
                continue;
            }

            String key = userId + "|" + date;
            Map<String, Object> target = merged.computeIfAbsent(key, value -> baseAttendanceLog(userById.get(userId), userId, date));

            if (target.get("checkIn") == null && row.getCheckIn() != null) {
                target.put("checkIn", row.getCheckIn().toLocalTime().toString());
            }
            if (target.get("checkOut") == null && row.getCheckOut() != null) {
                target.put("checkOut", row.getCheckOut().toLocalTime().toString());
            }
            if (target.get("workHours") == null && row.getWorkHours() != null) {
                target.put("workHours", String.format(Locale.ROOT, "%.2f h", row.getWorkHours()));
            }
            if (target.get("status") == null || "Absent".equals(target.get("status"))) {
                target.put("status", Boolean.TRUE.equals(row.getLate()) ? "Late" : "Present");
            }
            if (target.get("source") == null) {
                target.put("source", "legacy");
            }
        }

        return merged.values().stream()
                .sorted(Comparator
                        .comparing((Map<String, Object> row) -> String.valueOf(row.getOrDefault("date", ""))).reversed()
                        .thenComparing(row -> String.valueOf(row.getOrDefault("name", ""))))
                .toList();
    }

    private Map<String, String> resolveWorkforceAliasMap(String companyId) {
        Map<String, String> aliases = new HashMap<>();
        Set<String> companyDepartmentIds = departmentRepository.findByCompanyIdOrderByNameAsc(companyId).stream()
                .map(Department::getId)
                .filter(Objects::nonNull)
                .collect(java.util.stream.Collectors.toSet());

        List<EmployeeRecord> employees = employeeRecordRepository.findByCompanyIdOrderByNameAsc(companyId);
        for (EmployeeRecord employee : employees) {
            if (Boolean.FALSE.equals(employee.getActive())) {
                continue;
            }
            Optional<String> resolvedUserId = resolveUserIdFromReferences(employee.getEmployeeId(), employee.getId(), employee.getEmail());
            if (resolvedUserId.isEmpty()) {
                continue;
            }

            String userId = resolvedUserId.get();
            addAlias(aliases, userId, userId);
            addAlias(aliases, employee.getEmployeeId(), userId);
            addAlias(aliases, employee.getId(), userId);
            addAlias(aliases, normalizeEmail(employee.getEmail()), userId);
        }

        List<ManagerRecord> managers = managerRecordRepository.findByCompanyIdOrderByNameAsc(companyId);
        for (ManagerRecord manager : managers) {
            if (Boolean.FALSE.equals(manager.getActive())) {
                continue;
            }
            Optional<String> resolvedUserId = resolveUserIdFromReferences(manager.getManagerId(), manager.getId(), manager.getEmail());
            if (resolvedUserId.isEmpty()) {
                continue;
            }

            String userId = resolvedUserId.get();
            addAlias(aliases, userId, userId);
            addAlias(aliases, manager.getManagerId(), userId);
            addAlias(aliases, manager.getId(), userId);
            addAlias(aliases, normalizeEmail(manager.getEmail()), userId);
        }

        List<com.worksphere.entity.User> users = userRepository.findAll();
        for (com.worksphere.entity.User user : users) {
            String roleId = user.getRoleId() == null ? "" : user.getRoleId().trim().toUpperCase(Locale.ROOT);
            if (!roleId.equals("ADMIN") && !roleId.equals("MANAGER") && !roleId.equals("EMPLOYEE")) {
                continue;
            }

            boolean belongsToCompanyDepartment = user.getDepartmentId() != null
                    && companyDepartmentIds.contains(user.getDepartmentId());
            boolean alreadyMapped = aliases.containsValue(user.getId());
            if (!belongsToCompanyDepartment && !alreadyMapped) {
                continue;
            }

            addAlias(aliases, user.getId(), user.getId());
            addAlias(aliases, normalizeEmail(user.getEmail()), user.getId());
        }

        return aliases;
    }

    private void addAlias(Map<String, String> aliases, String alias, String userId) {
        if (alias == null || alias.isBlank() || userId == null || userId.isBlank()) {
            return;
        }
        aliases.put(alias, userId);
    }

    private void appendCurrentAdminAlias(Map<String, String> aliases, Authentication authentication) {
        resolveAuthenticatedUser(authentication).ifPresent(user -> {
            addAlias(aliases, user.getId(), user.getId());
            addAlias(aliases, normalizeEmail(user.getEmail()), user.getId());
        });
    }

    private Optional<com.worksphere.entity.User> resolveAuthenticatedUser(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || authentication.getName().isBlank()) {
            return Optional.empty();
        }
        return userRepository.findByEmail(normalizeEmail(authentication.getName()));
    }

    private Map<String, Object> baseAttendanceLog(com.worksphere.entity.User user, String userId, LocalDate date) {
        Map<String, Object> row = new HashMap<>();
        row.put("userId", userId);
        row.put("date", date.toString());
        row.put("name", user == null ? "Unknown" : user.getName());
        row.put("email", user == null ? "" : user.getEmail());
        row.put("role", user == null ? "EMPLOYEE" : user.getRoleId());
        row.put("status", "Absent");
        row.put("checkIn", null);
        row.put("checkOut", null);
        row.put("workHours", null);
        row.put("source", null);
        return row;
    }

    private String normalizeStatusLabel(String status, java.time.LocalTime checkIn) {
        if (status == null || status.isBlank()) {
            return checkIn == null ? "Absent" : "Present";
        }
        String normalized = status.trim().toLowerCase(Locale.ROOT);
        if (normalized.equals("late")) return "Late";
        if (normalized.equals("present")) return "Present";
        if (normalized.equals("absent")) return "Absent";
        if (normalized.equals("half day") || normalized.equals("half-day")) return "Half Day";
        return status;
    }

    private Optional<String> resolveUserIdFromReferences(String primaryReference, String fallbackReference, String email) {
        if (primaryReference != null && !primaryReference.isBlank() && userRepository.findById(primaryReference).isPresent()) {
            return Optional.of(primaryReference);
        }

        if (fallbackReference != null && !fallbackReference.isBlank() && userRepository.findById(fallbackReference).isPresent()) {
            return Optional.of(fallbackReference);
        }

        String normalizedEmail = normalizeEmail(email);
        if (normalizedEmail == null || normalizedEmail.isBlank()) {
            return Optional.empty();
        }

        return userRepository.findByEmail(normalizedEmail)
                .map(com.worksphere.entity.User::getId);
    }

    @PostMapping("/leave/policy")
    public CompanyRecord saveLeavePolicy(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody Map<String, Object> payload
    ) {
        requireAdmin(authorization, role, companyId);
        CompanyRecord company = companyRecordRepository.findByCompanyId(companyId)
                .orElse(CompanyRecord.builder().companyId(companyId).companyName("WorkSphere Company").build());
        company.setAttendanceRules(company.getAttendanceRules() == null ? "" : company.getAttendanceRules());
        company.setNotificationSettings("LEAVE_POLICY=" + payload);
        return companyRecordRepository.save(company);
    }

    @GetMapping("/leave/policy")
    public CompanyRecord getLeavePolicy(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return companyRecordRepository.findByCompanyId(companyId)
                .orElse(CompanyRecord.builder().companyId(companyId).companyName("WorkSphere Company").build());
    }

    @PutMapping("/leave/approve/{id}")
    public LeaveRecord approveLeave(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id
    ) {
        requireAdmin(authorization, role, companyId);
        LeaveRecord leaveRecord = leaveRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Leave not found"));
        if (!companyId.equals(leaveRecord.getCompanyId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Data isolation rule violation.");
        }
        leaveRecord.setStatus("APPROVED");
        return leaveRecordRepository.save(leaveRecord);
    }

    @PostMapping("/payroll/generate")
    public PayrollRecord generatePayroll(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody PayrollRecord payload
    ) {
        requireAdmin(authorization, role, companyId);
        String canonicalUserId = resolveCanonicalPayrollUserId(payload.getEmployeeId(), companyId);
        if (canonicalUserId == null || canonicalUserId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Employee/Manager reference is required.");
        }

        payload.setCompanyId(companyId);
        payload.setEmployeeId(canonicalUserId);
        payload.setMonth(normalizePayrollMonth(payload.getMonth()));

        Map<String, Double> autoCalculated = computePayrollFromAttendanceAndLeave(
                canonicalUserId,
                payload.getMonth(),
                payload.getGrossSalary(),
                payload.getBonus(),
                payload.getReimbursement(),
                payload.getTax()
        );

        payload.setGrossSalary(autoCalculated.get("grossSalary"));
        payload.setBonus(autoCalculated.get("bonus"));
        payload.setReimbursement(autoCalculated.get("reimbursement"));
        payload.setTax(autoCalculated.get("tax"));
        payload.setNetSalary(autoCalculated.get("netSalary"));

        if (payload.getPayslipUrl() == null || payload.getPayslipUrl().isBlank()) {
            payload.setPayslipUrl("/payslips/" + companyId + "/" + payload.getEmployeeId() + ".pdf");
        }
        return payrollRecordRepository.save(payload);
    }

    private Map<String, Double> computePayrollFromAttendanceAndLeave(
            String userId,
            String month,
            Double requestedGross,
            Double requestedBonus,
            Double requestedReimbursement,
            Double requestedTax
    ) {
        YearMonth yearMonth = parseYearMonth(month);
        LocalDate from = yearMonth.atDay(1);
        LocalDate to = yearMonth.atEndOfMonth();

        int expectedWorkingDays = countWorkingDays(from, to);
        Set<LocalDate> presentDays = resolvePresentDays(userId, from, to);
        double approvedLeaveDays = resolveApprovedLeaveDays(userId, from, to);

        double payableDays = presentDays.size() + approvedLeaveDays;
        if (payableDays <= 0) {
            payableDays = expectedWorkingDays;
        }
        payableDays = Math.min(expectedWorkingDays, payableDays);

        double baseGross = resolveBaseGross(userId, requestedGross);
        double attendanceAdjustedGross = expectedWorkingDays == 0
                ? baseGross
                : roundCurrency(baseGross * (payableDays / expectedWorkingDays));

        double bonus = requestedBonus == null ? 0.0 : requestedBonus;
        double reimbursement = requestedReimbursement == null ? 0.0 : requestedReimbursement;
        double tax;
        if (requestedTax == null) {
            tax = roundCurrency(Math.max(0.0, attendanceAdjustedGross * 0.10));
        } else if (requestedTax >= 0 && requestedTax <= 100) {
            tax = roundCurrency(Math.max(0.0, attendanceAdjustedGross * (requestedTax / 100.0)));
        } else {
            tax = roundCurrency(Math.max(0.0, requestedTax));
        }
        double net = roundCurrency(Math.max(0.0, attendanceAdjustedGross + bonus + reimbursement - tax));

        Map<String, Double> values = new HashMap<>();
        values.put("grossSalary", attendanceAdjustedGross);
        values.put("bonus", roundCurrency(bonus));
        values.put("reimbursement", roundCurrency(reimbursement));
        values.put("tax", roundCurrency(tax));
        values.put("netSalary", net);
        return values;
    }

    private Set<LocalDate> resolvePresentDays(String userId, LocalDate from, LocalDate to) {
        Set<LocalDate> presentDates = new HashSet<>();

        attendanceRepository.findByUserId(userId).stream()
                .filter(item -> item.getDate() != null)
                .filter(item -> !item.getDate().isBefore(from) && !item.getDate().isAfter(to))
                .filter(item -> {
                    String status = item.getStatus() == null ? "" : item.getStatus().trim().toLowerCase(Locale.ROOT);
                    return "present".equals(status) || "late".equals(status);
                })
                .map(Attendance::getDate)
                .forEach(presentDates::add);

        attendanceRecordRepository.findByEmployeeIdInAndDateBetweenOrderByDateDesc(List.of(userId), from, to).stream()
                .map(AttendanceRecord::getDate)
                .filter(Objects::nonNull)
                .forEach(presentDates::add);

        return presentDates;
    }

    private double resolveApprovedLeaveDays(String userId, LocalDate from, LocalDate to) {
        double total = 0.0;

        List<Leave> leaves = leaveRepository.findByUserIdOrderByFromDateDesc(userId);
        for (Leave leave : leaves) {
            if (!"approved".equalsIgnoreCase(String.valueOf(leave.getStatus()))) {
                continue;
            }
            total += overlappingDays(leave.getFromDate(), leave.getToDate(), from, to);
        }

        List<LeaveRecord> leaveRecords = leaveRecordRepository.findByEmployeeIdOrderByFromDateDesc(userId);
        for (LeaveRecord leaveRecord : leaveRecords) {
            if (!"approved".equalsIgnoreCase(String.valueOf(leaveRecord.getStatus()))) {
                continue;
            }
            total += overlappingDays(leaveRecord.getFromDate(), leaveRecord.getToDate(), from, to);
        }

        return total;
    }

    private double overlappingDays(LocalDate leaveStart, LocalDate leaveEnd, LocalDate monthStart, LocalDate monthEnd) {
        if (leaveStart == null || leaveEnd == null || leaveEnd.isBefore(leaveStart)) {
            return 0.0;
        }
        LocalDate start = leaveStart.isBefore(monthStart) ? monthStart : leaveStart;
        LocalDate end = leaveEnd.isAfter(monthEnd) ? monthEnd : leaveEnd;
        if (end.isBefore(start)) {
            return 0.0;
        }

        double days = 0.0;
        LocalDate cursor = start;
        while (!cursor.isAfter(end)) {
            DayOfWeek day = cursor.getDayOfWeek();
            if (day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY) {
                days += 1.0;
            }
            cursor = cursor.plusDays(1);
        }
        return days;
    }

    private int countWorkingDays(LocalDate from, LocalDate to) {
        int days = 0;
        LocalDate cursor = from;
        while (!cursor.isAfter(to)) {
            DayOfWeek day = cursor.getDayOfWeek();
            if (day != DayOfWeek.SATURDAY && day != DayOfWeek.SUNDAY) {
                days++;
            }
            cursor = cursor.plusDays(1);
        }
        return days;
    }

    private double resolveBaseGross(String userId, Double requestedGross) {
        if (requestedGross != null && requestedGross > 0) {
            return requestedGross;
        }

        return payrollRecordRepository.findByEmployeeIdOrderByMonthDesc(userId).stream()
                .map(PayrollRecord::getGrossSalary)
                .filter(Objects::nonNull)
                .filter(value -> value > 0)
                .findFirst()
                .orElse(3000.0);
    }

    private String normalizePayrollMonth(String rawMonth) {
        if (rawMonth == null || rawMonth.isBlank()) {
            return YearMonth.now().toString();
        }

        String trimmed = rawMonth.trim();
        if (trimmed.matches("\\d{4}-\\d{2}$")) {
            return trimmed;
        }
        if (trimmed.matches("\\d{4}-\\d{2}-\\d{2}$")) {
            return trimmed.substring(0, 7);
        }

        try {
            return YearMonth.parse(trimmed).toString();
        } catch (Exception ignored) {
            return YearMonth.now().toString();
        }
    }

    private YearMonth parseYearMonth(String month) {
        String normalized = normalizePayrollMonth(month);
        return YearMonth.parse(normalized);
    }

    private double roundCurrency(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    @GetMapping("/payroll/report")
    public List<PayrollRecord> payrollReport(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return payrollRecordRepository.findByCompanyIdOrderByMonthDesc(companyId);
    }

        @GetMapping("/payroll/summary")
        public Map<String, Object> payrollSummary(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
        ) {
        requireAdmin(authorization, role, companyId);
        List<PayrollRecord> records = payrollRecordRepository.findByCompanyIdOrderByMonthDesc(companyId);
        double gross = records.stream().map(PayrollRecord::getGrossSalary).filter(Objects::nonNull).mapToDouble(Double::doubleValue).sum();
        double net = records.stream().map(PayrollRecord::getNetSalary).filter(Objects::nonNull).mapToDouble(Double::doubleValue).sum();
        double bonus = records.stream().map(PayrollRecord::getBonus).filter(Objects::nonNull).mapToDouble(Double::doubleValue).sum();
        return Map.of(
            "totalRecords", records.size(),
            "grossSalary", gross,
            "netSalary", net,
            "bonus", bonus
        );
        }

    @PostMapping("/tasks")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public TaskRecord createTask(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody TaskRecord payload
    ) {
        requireAdmin(authorization, role, companyId);
        payload.setCompanyId(companyId);
        if (payload.getStatus() == null) payload.setStatus("PENDING");
        return taskRecordRepository.save(payload);
    }

    @GetMapping("/tasks")
    public List<TaskRecord> getTasks(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return taskRecordRepository.findByCompanyIdOrderByDeadlineAsc(companyId);
    }

    @GetMapping("/requests")
    public List<PortalRequest> getRequests(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return portalRequestRepository.findByCompanyIdOrderByIdDesc(companyId);
    }

    @PutMapping("/requests/approve/{id}")
    public PortalRequest approveRequest(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id
    ) {
        requireAdmin(authorization, role, companyId);
        PortalRequest request = portalRequestRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));
        if (!companyId.equals(request.getCompanyId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Data isolation rule violation.");
        }
        request.setStatus("APPROVED");
        return portalRequestRepository.save(request);
    }

    @PostMapping("/documents")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public DocumentRecord createDocument(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody DocumentRecord payload
    ) {
        requireAdmin(authorization, role, companyId);
        payload.setCompanyId(companyId);
        return documentRecordRepository.save(payload);
    }

    @GetMapping("/documents")
    public List<DocumentRecord> getDocuments(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return documentRecordRepository.findByCompanyIdOrderByIdDesc(companyId);
    }

    @PostMapping("/performance/review")
    public PerformanceRecord reviewPerformance(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestHeader("X-User-Id") String userId,
            @RequestBody PerformanceRecord payload
    ) {
        requireAdmin(authorization, role, companyId);
        payload.setCompanyId(companyId);
        payload.setReviewerId(userId);
        if (payload.getPeriod() == null) payload.setPeriod(LocalDate.now().toString());
        return performanceRecordRepository.save(payload);
    }

    @GetMapping("/performance")
    public List<PerformanceRecord> getPerformance(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return performanceRecordRepository.findByCompanyIdOrderByPeriodDesc(companyId);
    }

    @GetMapping("/reports")
    public Map<String, Object> reports(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        Map<String, Object> summary = new HashMap<>();
        summary.put("employees", employeeRecordRepository.findByCompanyIdOrderByNameAsc(companyId).size());
        summary.put("attendanceEntries", attendanceRecordRepository.findByCompanyIdOrderByDateDesc(companyId).size());
        summary.put("leaveEntries", leaveRecordRepository.findByCompanyIdOrderByFromDateDesc(companyId).size());
        summary.put("payrollEntries", payrollRecordRepository.findByCompanyIdOrderByMonthDesc(companyId).size());
        summary.put("tasks", taskRecordRepository.findByCompanyIdOrderByDeadlineAsc(companyId).size());
        summary.put("performanceReviews", performanceRecordRepository.findByCompanyIdOrderByPeriodDesc(companyId).size());
        return summary;
    }

    @PostMapping("/announcements")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public AnnouncementRecord postAnnouncement(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody AnnouncementRecord payload
    ) {
        requireAdmin(authorization, role, companyId);
        payload.setCompanyId(companyId);
        payload.setPostedByRole("ADMIN");
        if (payload.getPostedById() == null || payload.getPostedById().isBlank()) {
            payload.setPostedById("ADMIN");
        }
        if (payload.getPostedAt() == null || payload.getPostedAt().isBlank()) {
            payload.setPostedAt(LocalDateTime.now().toString());
        }
        return announcementRecordRepository.save(payload);
    }

    @GetMapping("/announcements")
    public List<AnnouncementRecord> getAnnouncements(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return announcementRecordRepository.findByCompanyIdOrderByPostedAtDesc(companyId);
    }

    @PutMapping("/announcements/{id}")
    public AnnouncementRecord updateAnnouncement(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id,
            @RequestBody AnnouncementRecord payload
    ) {
        requireAdmin(authorization, role, companyId);
        AnnouncementRecord existing = announcementRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Announcement not found"));
        if (!companyId.equals(existing.getCompanyId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Data isolation rule violation.");
        }

        if (payload.getTitle() != null && isBlank(payload.getTitle())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title is required.");
        }
        if (payload.getMessage() != null && isBlank(payload.getMessage())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Message is required.");
        }

        if (!isBlank(payload.getTitle())) existing.setTitle(payload.getTitle().trim());
        if (!isBlank(payload.getMessage())) existing.setMessage(payload.getMessage().trim());
        if (!isBlank(payload.getCategory())) existing.setCategory(payload.getCategory().trim());
        if (!isBlank(payload.getPostedAt())) existing.setPostedAt(payload.getPostedAt().trim());

        return announcementRecordRepository.save(existing);
    }

    @DeleteMapping("/announcements/{id}")
    public Map<String, String> deleteAnnouncement(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id
    ) {
        requireAdmin(authorization, role, companyId);
        AnnouncementRecord existing = announcementRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Announcement not found"));
        if (!companyId.equals(existing.getCompanyId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Data isolation rule violation.");
        }
        announcementRecordRepository.deleteById(existing.getId());
        return Map.of("message", "Announcement deleted");
    }

    // ============= HOLIDAYS =============

    @PostMapping("/holidays")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public HolidayRecord createHoliday(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody HolidayRecord payload
    ) {
        requireAdmin(authorization, role, companyId);

        if (payload.getDate() == null || payload.getDate().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Date is required.");
        }
        if (payload.getName() == null || payload.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Holiday name is required.");
        }

        payload.setCompanyId(companyId);
        if (payload.getCreatedAt() == null || payload.getCreatedAt().isBlank()) {
            payload.setCreatedAt(LocalDateTime.now().toString());
        }
        payload.setUpdatedAt(LocalDateTime.now().toString());

        return holidayRecordRepository.save(payload);
    }

    @GetMapping("/holidays")
    public List<HolidayRecord> getHolidays(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        PortalAccessGuard.validateToken(authorization);
        return holidayRecordRepository.findByCompanyIdOrderByDateAsc(companyId);
    }

    @PutMapping("/holidays/{id}")
    public HolidayRecord updateHoliday(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id,
            @RequestBody HolidayRecord payload
    ) {
        requireAdmin(authorization, role, companyId);

        HolidayRecord existing = holidayRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Holiday not found"));

        if (!companyId.equals(existing.getCompanyId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Data isolation rule violation.");
        }

        if (payload.getDate() != null && payload.getDate().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Date is required.");
        }
        if (payload.getName() != null && payload.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Holiday name is required.");
        }

        if (payload.getDate() != null && !payload.getDate().isBlank()) {
            existing.setDate(payload.getDate().trim());
        }
        if (payload.getName() != null && !payload.getName().isBlank()) {
            existing.setName(payload.getName().trim());
        }
        existing.setUpdatedAt(LocalDateTime.now().toString());

        return holidayRecordRepository.save(existing);
    }

    @DeleteMapping("/holidays/{id}")
    public Map<String, String> deleteHoliday(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id
    ) {
        requireAdmin(authorization, role, companyId);

        HolidayRecord existing = holidayRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Holiday not found"));

        if (!companyId.equals(existing.getCompanyId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Data isolation rule violation.");
        }

        holidayRecordRepository.deleteById(existing.getId());
        return Map.of("message", "Holiday deleted");
    }

    // ============= MESSAGES =============

    @GetMapping("/recipients")
    public List<Map<String, Object>> getAdminRecipients(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);

        List<Map<String, Object>> recipients = new ArrayList<>();

        // Add all managers
        List<ManagerRecord> managers = managerRecordRepository.findByCompanyIdOrderByNameAsc(companyId);
        for (ManagerRecord manager : managers) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", manager.getId());
            item.put("name", manager.getName());
            item.put("role", "Manager");
            recipients.add(item);
        }

        // Add all employees
        List<EmployeeRecord> employees = employeeRecordRepository.findByCompanyIdOrderByNameAsc(companyId);
        for (EmployeeRecord employee : employees) {
            Map<String, Object> item = new HashMap<>();
            item.put("id", employee.getEmployeeId());
            item.put("name", employee.getName());
            item.put("role", "Employee");
            recipients.add(item);
        }

        return recipients;
    }

    @PostMapping("/messages/send")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public MessageRecord sendAdminMessage(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody Map<String, String> payload
    ) {
        requireAdmin(authorization, role, companyId);
        
        String receiverId = payload.getOrDefault("receiver", payload.getOrDefault("receiverId", ""));
        if (receiverId == null || receiverId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "receiverId is required");
        }
        
        // Admin can send to: any manager or employee
        Optional<com.worksphere.entity.User> receiver = userRepository.findById(receiverId);
        if (receiver.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Recipient not found");
        }
        
        // Check if receiver's role is MANAGER or EMPLOYEE
        boolean isValidRole = receiver.map(com.worksphere.entity.User::getRoleId)
                .flatMap(roleRepository::findById)
                .map(Role::getName)
                .map(roleName -> roleName != null && 
                     (roleName.equalsIgnoreCase("MANAGER") || roleName.equalsIgnoreCase("EMPLOYEE")))
                .orElse(false);
        
        if (!isValidRole) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin can only send messages to managers or employees");
        }

        MessageRecord message = MessageRecord.builder()
                .companyId(companyId)
                .senderId("ADMIN")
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
        createNotification(receiverId, "MESSAGE_RECEIVED", "New message from admin: " + messagePreview);
        
        return saved;
    }

    @GetMapping("/messages")
    public List<MessageRecord> getAdminMessages(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return messageRecordRepository.findBySenderIdOrReceiverIdOrderBySentAtDesc("ADMIN", companyId);
    }

    @GetMapping("/subscription")
    public SubscriptionRecord getSubscription(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return subscriptionRecordRepository.findByCompanyId(companyId)
                .orElse(SubscriptionRecord.builder()
                        .companyId(companyId)
                        .planName("all-in-one")
                        .enabledModules(List.of("HR Management", "Payroll Management", "Work Management", "Performance Module", "Advanced Reports"))
                        .employeeLimit(500)
                        .managerLimit(50)
                        .currentEmployees(employeeRecordRepository.findByCompanyIdOrderByNameAsc(companyId).size())
                        .currentManagers(managerRecordRepository.findByCompanyIdOrderByNameAsc(companyId).size())
                        .status("ACTIVE")
                        .build());
    }

    @PutMapping("/subscription/update")
    public SubscriptionRecord updateSubscription(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody SubscriptionRecord payload
    ) {
        requireAdmin(authorization, role, companyId);
        payload.setCompanyId(companyId);
        return subscriptionRecordRepository.save(payload);
    }

    @PutMapping("/company-settings")
    public CompanyRecord updateCompanySettings(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody CompanyRecord payload
    ) {
        requireAdmin(authorization, role, companyId);
        payload.setCompanyId(companyId);
        return companyRecordRepository.save(payload);
    }

        @GetMapping("/company-settings")
        public CompanyRecord getCompanySettings(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
        ) {
        requireAdmin(authorization, role, companyId);
        return companyRecordRepository.findByCompanyId(companyId)
            .orElse(CompanyRecord.builder().companyId(companyId).companyName("WorkSphere Company").build());
        }

        @GetMapping("/dashboard-home")
        public Map<String, Object> dashboardHome(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
        ) {
        requireAdmin(authorization, role, companyId);

        List<EmployeeRecord> employees = employeeRecordRepository.findByCompanyIdOrderByNameAsc(companyId);
        List<ManagerRecord> managers = managerRecordRepository.findByCompanyIdOrderByNameAsc(companyId);
        List<AttendanceRecord> attendance = attendanceRecordRepository.findByCompanyIdOrderByDateDesc(companyId);
        List<PortalRequest> requests = portalRequestRepository.findByCompanyIdOrderByIdDesc(companyId);
        List<PayrollRecord> payroll = payrollRecordRepository.findByCompanyIdOrderByMonthDesc(companyId);
        List<TaskRecord> tasks = taskRecordRepository.findByCompanyIdOrderByDeadlineAsc(companyId);
        List<LeaveRecord> leaves = leaveRecordRepository.findByCompanyIdOrderByFromDateDesc(companyId);
        List<AnnouncementRecord> announcements = announcementRecordRepository.findByCompanyIdOrderByPostedAtDesc(companyId);
        List<PerformanceRecord> performance = performanceRecordRepository.findByCompanyIdOrderByPeriodDesc(companyId);

        long pendingRequests = requests.stream().filter(r -> "PENDING".equalsIgnoreCase(r.getStatus())).count();
        long taskPending = tasks.stream().filter(t -> "PENDING".equalsIgnoreCase(t.getStatus()) || "IN_PROGRESS".equalsIgnoreCase(t.getStatus())).count();
        long leavePending = leaves.stream().filter(l -> "PENDING".equalsIgnoreCase(l.getStatus())).count();
        double payrollNet = payroll.stream().map(PayrollRecord::getNetSalary).filter(Objects::nonNull).mapToDouble(Double::doubleValue).sum();

        return Map.of(
            "totalEmployees", employees.size(),
            "totalManagers", managers.size(),
            "todayAttendanceEntries", attendance.stream().limit(1).findAny().isPresent() ? attendance.size() : 0,
            "pendingRequests", pendingRequests,
            "payrollSummary", payrollNet,
            "tasksOverview", taskPending,
            "leavePending", leavePending,
            "announcements", announcements.size(),
            "performanceReviews", performance.size()
        );
        }

    @PostMapping("/roles")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    public Role createRole(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestBody Role payload
    ) {
        requireAdmin(authorization, role, companyId);

        if (isBlank(payload.getName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role name is required.");
        }

        if (roleRepository.existsByCompanyIdAndNameIgnoreCase(companyId, payload.getName().trim())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Role name already exists.");
        }

        payload.setCompanyId(companyId);
        payload.setName(payload.getName().trim());
        payload.setDescription(payload.getDescription() == null ? null : payload.getDescription().trim());
        payload.setPermissions(sanitizePermissions(payload.getPermissions()));
        Role saved = roleRepository.save(payload);
        upsertPermissionRecord(companyId, null, saved.getName(), saved.getPermissions());
        return saved;
    }

    @GetMapping("/roles")
    public List<Role> getRoles(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId
    ) {
        requireAdmin(authorization, role, companyId);
        return roleRepository.findByCompanyIdOrderByNameAsc(companyId);
    }

    @PutMapping("/roles/{id}")
    public Role updateRole(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id,
            @RequestBody Role payload
    ) {
        requireAdmin(authorization, role, companyId);

        Role existing = roleRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Role not found"));

        String nextName = payload.getName() == null ? existing.getName() : payload.getName().trim();
        if (isBlank(nextName)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role name is required.");
        }

        if (roleRepository.existsByCompanyIdAndNameIgnoreCaseAndIdNot(companyId, nextName, id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Role name already exists.");
        }

        String previousName = existing.getName();
        existing.setName(nextName);
        existing.setDescription(payload.getDescription() == null ? null : payload.getDescription().trim());
        existing.setPermissions(sanitizePermissions(payload.getPermissions()));

        Role saved = roleRepository.save(existing);
        upsertPermissionRecord(companyId, previousName, saved.getName(), saved.getPermissions());
        return saved;
    }

    @DeleteMapping("/roles/{id}")
    public Map<String, String> deleteRole(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @PathVariable String id
    ) {
        requireAdmin(authorization, role, companyId);

        Role existing = roleRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Role not found"));

        roleRepository.deleteById(existing.getId());
        permissionRecordRepository.deleteByCompanyIdAndRoleNameIgnoreCase(companyId, existing.getName());

        return Map.of("message", "Role deleted");
    }

    @PostMapping("/maintenance/normalize-identifiers")
    public Map<String, Object> normalizeIdentifiers(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-Role") String role,
            @RequestHeader("X-Company-Id") String companyId,
            @RequestParam(defaultValue = "true") boolean dryRun
    ) {
        requireAdmin(authorization, role, companyId);

        List<PayrollRecord> payrollRecords = payrollRecordRepository.findByCompanyIdOrderByMonthDesc(companyId);
        int payrollScanned = payrollRecords.size();
        int payrollUpdated = 0;
        List<String> payrollChanges = new ArrayList<>();

        for (PayrollRecord payrollRecord : payrollRecords) {
            String current = payrollRecord.getEmployeeId();
            String canonical = resolveCanonicalEmployeeId(current, companyId);
            if (canonical == null || canonical.isBlank() || Objects.equals(current, canonical)) {
                continue;
            }

            payrollUpdated++;
            if (payrollChanges.size() < 20) {
                payrollChanges.add(payrollRecord.getId() + ":" + current + "->" + canonical);
            }

            if (!dryRun) {
                payrollRecord.setEmployeeId(canonical);
                if (payrollRecord.getPayslipUrl() == null || payrollRecord.getPayslipUrl().isBlank()) {
                    payrollRecord.setPayslipUrl("/payslips/" + companyId + "/" + canonical + ".pdf");
                }
                payrollRecordRepository.save(payrollRecord);
            }
        }

        List<LeaveRecord> allLeaves = leaveRecordRepository.findAll();
        int leaveScanned = 0;
        int leaveUpdated = 0;
        List<String> leaveChanges = new ArrayList<>();

        for (LeaveRecord leaveRecord : allLeaves) {
            Optional<EmployeeRecord> employeeRecord = resolveEmployeeRecordForCompany(leaveRecord.getEmployeeId(), companyId);
            boolean inScope = companyId.equals(leaveRecord.getCompanyId()) ||
                    (leaveRecord.getCompanyId() == null || leaveRecord.getCompanyId().isBlank()) && employeeRecord.isPresent();

            if (!inScope) {
                continue;
            }

            leaveScanned++;

            String current = leaveRecord.getEmployeeId();
            String canonical = resolveCanonicalEmployeeId(current, companyId);
            String resolvedCompanyId = leaveRecord.getCompanyId();
            if (resolvedCompanyId == null || resolvedCompanyId.isBlank()) {
                resolvedCompanyId = companyId;
            }

            boolean idNeedsUpdate = canonical != null && !canonical.isBlank() && !Objects.equals(current, canonical);
            boolean companyNeedsUpdate = !Objects.equals(leaveRecord.getCompanyId(), resolvedCompanyId);
            if (!idNeedsUpdate && !companyNeedsUpdate) {
                continue;
            }

            leaveUpdated++;
            if (leaveChanges.size() < 20) {
                leaveChanges.add(leaveRecord.getId() + ":" + current + "->" + (idNeedsUpdate ? canonical : current));
            }

            if (!dryRun) {
                if (idNeedsUpdate) {
                    leaveRecord.setEmployeeId(canonical);
                }
                leaveRecord.setCompanyId(resolvedCompanyId);
                leaveRecordRepository.save(leaveRecord);
            }
        }

        return Map.of(
                "companyId", companyId,
                "dryRun", dryRun,
                "payroll", Map.of(
                        "scanned", payrollScanned,
                        "updated", payrollUpdated,
                        "sampleChanges", payrollChanges
                ),
                "leave", Map.of(
                        "scanned", leaveScanned,
                        "updated", leaveUpdated,
                        "sampleChanges", leaveChanges
                )
        );
    }

    private String resolveCanonicalEmployeeId(String employeeReference, String companyId) {
        return resolveCanonicalPayrollUserId(employeeReference, companyId);
    }

    private String resolveCanonicalPayrollUserId(String reference, String companyId) {
        if (reference == null || reference.isBlank()) {
            return reference;
        }

        if (userRepository.findById(reference).isPresent()) {
            return reference;
        }

        String normalizedReference = normalizeEmail(reference);
        if (normalizedReference != null) {
            Optional<String> byUserEmail = userRepository.findByEmail(normalizedReference)
                    .map(com.worksphere.entity.User::getId);
            if (byUserEmail.isPresent()) {
                return byUserEmail.get();
            }
        }

        String employeeResolved = resolveCanonicalFromEmployee(reference, companyId);
        if (!Objects.equals(employeeResolved, reference)) {
            return employeeResolved;
        }

        return resolveCanonicalFromManager(reference, companyId);
    }

    private String resolveCanonicalFromEmployee(String employeeReference, String companyId) {
        if (employeeReference == null || employeeReference.isBlank()) {
            return employeeReference;
        }

        if (userRepository.findById(employeeReference).isPresent()) {
            return employeeReference;
        }

        EmployeeRecord employeeRecord = employeeRecordRepository.findById(employeeReference)
                .filter(record -> companyId.equals(record.getCompanyId()))
                .or(() -> employeeRecordRepository.findByCompanyIdAndEmployeeId(companyId, employeeReference))
                .or(() -> employeeRecordRepository.findByEmail(employeeReference)
                        .filter(record -> companyId.equals(record.getCompanyId())))
                .orElse(null);

        if (employeeRecord == null || employeeRecord.getEmail() == null || employeeRecord.getEmail().isBlank()) {
            return employeeReference;
        }

        return userRepository.findByEmail(employeeRecord.getEmail())
                .map(com.worksphere.entity.User::getId)
                .orElse(employeeReference);
    }

    private String resolveCanonicalFromManager(String managerReference, String companyId) {
        if (managerReference == null || managerReference.isBlank()) {
            return managerReference;
        }

        ManagerRecord managerRecord = managerRecordRepository.findById(managerReference)
                .filter(record -> companyId.equals(record.getCompanyId()))
                .or(() -> managerRecordRepository.findByCompanyIdAndManagerId(companyId, managerReference))
                .or(() -> managerRecordRepository.findByEmailIgnoreCase(managerReference)
                        .filter(record -> companyId.equals(record.getCompanyId())))
                .orElse(null);

        if (managerRecord == null || managerRecord.getEmail() == null || managerRecord.getEmail().isBlank()) {
            return managerReference;
        }

        return userRepository.findByEmail(normalizeEmail(managerRecord.getEmail()))
                .map(com.worksphere.entity.User::getId)
                .orElse(managerReference);
    }

    private Optional<EmployeeRecord> resolveEmployeeRecordForCompany(String employeeReference, String companyId) {
        if (employeeReference == null || employeeReference.isBlank()) {
            return Optional.empty();
        }

        Optional<EmployeeRecord> direct = employeeRecordRepository.findById(employeeReference)
                .filter(record -> companyId.equals(record.getCompanyId()));
        if (direct.isPresent()) {
            return direct;
        }

        Optional<EmployeeRecord> byEmployeeCode = employeeRecordRepository.findByCompanyIdAndEmployeeId(companyId, employeeReference);
        if (byEmployeeCode.isPresent()) {
            return byEmployeeCode;
        }

        Optional<EmployeeRecord> byEmail = employeeRecordRepository.findByEmail(employeeReference)
                .filter(record -> companyId.equals(record.getCompanyId()));
        if (byEmail.isPresent()) {
            return byEmail;
        }

        return userRepository.findById(employeeReference)
                .map(com.worksphere.entity.User::getEmail)
                .filter(email -> email != null && !email.isBlank())
                .flatMap(employeeRecordRepository::findByEmail)
                .filter(record -> companyId.equals(record.getCompanyId()));
    }

    private com.worksphere.entity.Department resolveDepartmentForCompany(String departmentReference, String companyId) {
        if (isBlank(departmentReference)) {
            return null;
        }

        String normalized = departmentReference.trim();

        Optional<com.worksphere.entity.Department> byId = departmentRepository.findByIdAndCompanyId(normalized, companyId);
        if (byId.isPresent()) {
            return byId.get();
        }

        return departmentRepository.findByCompanyIdOrderByNameAsc(companyId).stream()
                .filter(department -> department.getName() != null && department.getName().equalsIgnoreCase(normalized))
                .findFirst()
                .orElse(null);
    }

    private ManagerRecord resolveManagerForEmployee(String companyId, String managerReference, com.worksphere.entity.Department department) {
        String reference = isBlank(managerReference)
                ? (department == null ? null : department.getManagerId())
                : managerReference;
        if (isBlank(reference)) {
            return null;
        }

        String normalized = reference.trim();

        Optional<ManagerRecord> byId = managerRecordRepository.findByIdAndCompanyId(normalized, companyId);
        if (byId.isPresent()) {
            return byId.get();
        }

        Optional<ManagerRecord> byManagerId = managerRecordRepository.findByCompanyIdAndManagerId(companyId, normalized);
        if (byManagerId.isPresent()) {
            return byManagerId.get();
        }

        return managerRecordRepository.findByEmailIgnoreCase(normalized)
                .filter(managerRecord -> companyId.equals(managerRecord.getCompanyId()))
                .orElse(null);
    }

    private void addEmployeeToManagerTeam(ManagerRecord managerRecord, String employeeUserId) {
        if (managerRecord == null || isBlank(employeeUserId)) {
            return;
        }

        List<String> memberIds = managerRecord.getTeamMemberIds() == null
                ? new ArrayList<>()
                : new ArrayList<>(managerRecord.getTeamMemberIds());
        if (!memberIds.contains(employeeUserId)) {
            memberIds.add(employeeUserId);
            managerRecord.setTeamMemberIds(memberIds);
            managerRecordRepository.save(managerRecord);
        }
    }

    private void removeEmployeeFromManagerTeam(String managerReference, String employeeUserId, String companyId) {
        if (isBlank(managerReference) || isBlank(employeeUserId)) {
            return;
        }

        ManagerRecord managerRecord = resolveManagerForEmployee(companyId, managerReference, null);
        if (managerRecord == null || managerRecord.getTeamMemberIds() == null || managerRecord.getTeamMemberIds().isEmpty()) {
            return;
        }

        List<String> nextTeam = managerRecord.getTeamMemberIds().stream()
                .filter(memberId -> !employeeUserId.equals(memberId))
                .toList();

        if (nextTeam.size() != managerRecord.getTeamMemberIds().size()) {
            managerRecord.setTeamMemberIds(new ArrayList<>(nextTeam));
            managerRecordRepository.save(managerRecord);
        }
    }

    private String resolveDepartmentIdForEmployee(EmployeeRecord employeeRecord, String companyId) {
        if (employeeRecord == null || isBlank(employeeRecord.getDepartment())) {
            return null;
        }

        com.worksphere.entity.Department department = resolveDepartmentForCompany(employeeRecord.getDepartment(), companyId);
        return department == null ? null : department.getId();
    }

    private String resolveEmployeeUserId(EmployeeRecord employeeRecord) {
        if (employeeRecord == null) {
            return null;
        }
        if (!isBlank(employeeRecord.getEmployeeId())) {
            return employeeRecord.getEmployeeId();
        }
        if (!isBlank(employeeRecord.getEmail())) {
            return userRepository.findByEmail(normalizeEmail(employeeRecord.getEmail()))
                    .map(com.worksphere.entity.User::getId)
                    .orElse(null);
        }
        return null;
    }

    private void syncUserAccount(
            String oldEmail,
            String newEmail,
            String name,
            String rawPassword,
            String roleId,
            String departmentId,
            Boolean active
    ) {
        String normalizedOldEmail = normalizeEmail(oldEmail);
        String normalizedNewEmail = normalizeEmail(newEmail);

        if (isBlank(normalizedNewEmail)) {
            return;
        }

        Optional<com.worksphere.entity.User> byNewEmail = userRepository.findByEmail(normalizedNewEmail);
        Optional<com.worksphere.entity.User> byOldEmail = isBlank(normalizedOldEmail)
                ? Optional.empty()
                : userRepository.findByEmail(normalizedOldEmail);

        if (byNewEmail.isPresent() && byOldEmail.isPresent() && !Objects.equals(byNewEmail.get().getId(), byOldEmail.get().getId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists.");
        }

        com.worksphere.entity.User user = byOldEmail.or(() -> byNewEmail).orElseGet(com.worksphere.entity.User::new);
        user.setName(name);
        user.setEmail(normalizedNewEmail);
        user.setRoleId(roleId);
        user.setDepartmentId(departmentId);
        user.setStatus(Boolean.FALSE.equals(active) ? "INACTIVE" : "ACTIVE");
        if (!isBlank(rawPassword)) {
            user.setPassword(passwordEncoder.encode(rawPassword));
        }

        if (isBlank(user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password is required to create login credentials.");
        }

        userRepository.save(user);
    }

    private String normalizeEmail(String email) {
        if (email == null) return null;
        String normalized = email.trim().toLowerCase(Locale.ROOT);
        return normalized.isBlank() ? null : normalized;
    }

    private boolean isBlank(String value) {
        return value == null || value.trim().isEmpty();
    }

    private List<String> sanitizePermissions(List<String> permissions) {
        if (permissions == null) {
            return new ArrayList<>();
        }

        LinkedHashSet<String> unique = new LinkedHashSet<>();
        for (String permission : permissions) {
            if (permission == null) {
                continue;
            }
            String normalized = permission.trim();
            if (!normalized.isBlank()) {
                unique.add(normalized);
            }
        }
        return new ArrayList<>(unique);
    }

    private void upsertPermissionRecord(String companyId, String oldRoleName, String roleName, List<String> actions) {
        Optional<PermissionRecord> existing = Optional.empty();
        if (!isBlank(oldRoleName)) {
            existing = permissionRecordRepository.findByCompanyIdAndRoleNameIgnoreCase(companyId, oldRoleName);
        }
        if (existing.isEmpty()) {
            existing = permissionRecordRepository.findByCompanyIdAndRoleNameIgnoreCase(companyId, roleName);
        }

        PermissionRecord permissionRecord = existing.orElseGet(PermissionRecord::new);
        permissionRecord.setCompanyId(companyId);
        permissionRecord.setRoleName(roleName);
        permissionRecord.setActions(actions == null ? new ArrayList<>() : actions);
        permissionRecordRepository.save(permissionRecord);
    }

    private void requireAdmin(String authorization, String role, String companyId) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateAdminRole(role);
        PortalAccessGuard.validateCompanyScope(companyId);
    }

    @Getter
    @Setter
    @NoArgsConstructor
    private static class AdminEmployeePayload {
        private String name;
        private String email;
        private String department;
        private String managerId;
        private Boolean active;
        private String password;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    private static class AdminManagerPayload {
        private String name;
        private String email;
        private String department;
        private Boolean active;
        private String password;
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
}
