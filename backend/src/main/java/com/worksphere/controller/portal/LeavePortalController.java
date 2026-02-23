package com.worksphere.controller.portal;

import com.worksphere.entity.LeaveRecord;
import com.worksphere.repository.EmployeeRecordRepository;
import com.worksphere.repository.LeaveRecordRepository;
import com.worksphere.repository.UserRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/leave")
@RequiredArgsConstructor
public class LeavePortalController {

    private final LeaveRecordRepository leaveRecordRepository;
    private final EmployeeRecordRepository employeeRecordRepository;
    private final UserRepository userRepository;

    @PostMapping("/apply")
    public LeaveRecord applyLeave(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId,
            @RequestBody LeaveRecord payload
    ) {
        PortalAccessGuard.validateToken(authorization);
        String canonicalUserId = resolveCanonicalUserId(userId);
        payload.setEmployeeId(canonicalUserId);
        if (payload.getCompanyId() == null || payload.getCompanyId().isBlank()) {
            payload.setCompanyId(resolveCompanyId(canonicalUserId, userId));
        }
        payload.setStatus(payload.getStatus() == null ? "Pending" : payload.getStatus());
        return leaveRecordRepository.save(payload);
    }

    @GetMapping("/my-leaves")
    public List<LeaveRecord> myLeaves(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId
    ) {
        PortalAccessGuard.validateToken(authorization);
        String canonicalUserId = resolveCanonicalUserId(userId);
        List<LeaveRecord> canonicalLeaves = leaveRecordRepository.findByEmployeeIdOrderByFromDateDesc(canonicalUserId);

        if (canonicalUserId.equals(userId)) {
            return canonicalLeaves;
        }

        List<LeaveRecord> legacyLeaves = leaveRecordRepository.findByEmployeeIdOrderByFromDateDesc(userId);
        Map<String, LeaveRecord> merged = new LinkedHashMap<>();
        canonicalLeaves.forEach(leave -> merged.put(leave.getId(), leave));
        legacyLeaves.forEach(leave -> merged.putIfAbsent(leave.getId(), leave));
        return List.copyOf(merged.values());
    }

    @DeleteMapping("/cancel/{id}")
    public Map<String, String> cancelLeave(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId,
            @PathVariable String id
    ) {
        PortalAccessGuard.validateToken(authorization);
        String canonicalUserId = resolveCanonicalUserId(userId);

        LeaveRecord leave = leaveRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Leave request not found"));

        if (!canonicalUserId.equals(leave.getEmployeeId()) && !userId.equals(leave.getEmployeeId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Employee can only cancel own leave requests.");
        }

        leaveRecordRepository.deleteById(id);
        return Map.of("message", "Leave request cancelled");
    }

    private String resolveCanonicalUserId(String userReference) {
        if (userReference == null || userReference.isBlank()) {
            return userReference;
        }

        if (userRepository.findById(userReference).isPresent()) {
            return userReference;
        }

        Optional<com.worksphere.entity.User> userFromEmployee = resolveEmployeeRecordByAny(userReference)
                .map(com.worksphere.entity.EmployeeRecord::getEmail)
                .filter(email -> email != null && !email.isBlank())
                .flatMap(userRepository::findByEmail);

        return userFromEmployee.map(com.worksphere.entity.User::getId).orElse(userReference);
    }

    private String resolveCompanyId(String canonicalUserId, String rawUserReference) {
        Optional<com.worksphere.entity.EmployeeRecord> employeeRecord = resolveEmployeeRecordByAny(rawUserReference)
                .or(() -> resolveEmployeeRecordByAny(canonicalUserId));

        if (employeeRecord.isEmpty()) {
            employeeRecord = userRepository.findById(canonicalUserId)
                    .map(com.worksphere.entity.User::getEmail)
                    .filter(email -> email != null && !email.isBlank())
                    .flatMap(employeeRecordRepository::findByEmail);
        }

        return employeeRecord.map(com.worksphere.entity.EmployeeRecord::getCompanyId).orElse(null);
    }

    private Optional<com.worksphere.entity.EmployeeRecord> resolveEmployeeRecordByAny(String reference) {
        if (reference == null || reference.isBlank()) {
            return Optional.empty();
        }

        return employeeRecordRepository.findById(reference)
                .or(() -> employeeRecordRepository.findByEmployeeId(reference))
                .or(() -> employeeRecordRepository.findByEmail(reference))
                .or(() -> userRepository.findById(reference)
                        .map(com.worksphere.entity.User::getEmail)
                        .filter(email -> email != null && !email.isBlank())
                        .flatMap(employeeRecordRepository::findByEmail));
    }
}
