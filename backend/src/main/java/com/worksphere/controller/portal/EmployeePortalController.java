package com.worksphere.controller.portal;

import com.worksphere.entity.MessageRecord;
import com.worksphere.entity.ManagerRecord;
import com.worksphere.entity.PortalNotification;
import com.worksphere.entity.User;
import com.worksphere.repository.DepartmentRepository;
import com.worksphere.repository.ManagerRecordRepository;
import com.worksphere.repository.MessageRecordRepository;
import com.worksphere.repository.PortalNotificationRepository;
import com.worksphere.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/portal/employee")
@RequiredArgsConstructor
public class EmployeePortalController {

    private final MessageRecordRepository messageRecordRepository;
    private final PortalNotificationRepository portalNotificationRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final ManagerRecordRepository managerRecordRepository;

    // ============= MESSAGES =============

    @PostMapping("/messages/send")
    @ResponseStatus(HttpStatus.CREATED)
    public MessageRecord sendEmployeeMessage(
            Authentication authentication,
            @RequestBody Map<String, String> payload) {
        String employeeId = getUserIdFromAuth(authentication);
        
        // Employee can only send to their manager
        User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
        
        String departmentId = employee.getDepartmentId();
        if (departmentId == null || departmentId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You are not assigned to a department");
        }
        
        // Find the manager of this department
        String managerReference = departmentRepository.findById(departmentId)
                .map(dept -> dept.getManagerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Department not found or has no manager"));

        if (managerReference == null || managerReference.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Your department has no assigned manager");
        }

        String managerId = resolveManagerUserId(managerReference);

        MessageRecord message = MessageRecord.builder()
                .companyId(resolveCompanyId(employeeId))
                .senderId(employeeId)
                .receiverId(managerId)
                .subject(payload.getOrDefault("subject", ""))
                .message(payload.getOrDefault("message", ""))
                .sentAt(LocalDateTime.now().toString())
                .build();

        MessageRecord saved = messageRecordRepository.save(message);
        
        // Create notification for manager
        String messagePreview = (payload.getOrDefault("subject", "").length() > 50 ? 
                payload.getOrDefault("subject", "").substring(0, 50) + "..." : 
                payload.getOrDefault("subject", ""));
        createNotification(managerId, "MESSAGE_RECEIVED", "New message from employee: " + messagePreview);
        
        return saved;
    }

    @GetMapping("/messages")
    public List<MessageRecord> getEmployeeMessages(Authentication authentication) {
        String employeeId = getUserIdFromAuth(authentication);
        
        // Get all messages sent to this employee or sent by this employee
        return messageRecordRepository.findBySenderIdOrReceiverIdOrderBySentAtDesc(employeeId, employeeId);
    }

    // ============= HELPER METHODS =============

    private String getUserIdFromAuth(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .map(User::getId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private String resolveCompanyId(String userId) {
        User user = userRepository.findById(userId)
                .orElse(null);
        
        if (user == null || user.getDepartmentId() == null) {
            return null;
        }
        
        return departmentRepository.findById(user.getDepartmentId())
                .map(dept -> dept.getCompanyId())
                .orElse(null);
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

    private String resolveManagerUserId(String managerReference) {
        if (userRepository.findById(managerReference).isPresent()) {
            return managerReference;
        }

        Optional<ManagerRecord> managerRecord = managerRecordRepository.findById(managerReference)
                .or(() -> managerRecordRepository.findByManagerId(managerReference))
                .or(() -> managerRecordRepository.findByEmailIgnoreCase(managerReference));

        if (managerRecord.isPresent()) {
            String managerUserId = managerRecord.map(ManagerRecord::getManagerId).orElse(null);
            if (managerUserId != null && !managerUserId.isBlank() && userRepository.findById(managerUserId).isPresent()) {
                return managerUserId;
            }

            String managerEmail = managerRecord.map(ManagerRecord::getEmail).orElse(null);
            if (managerEmail != null && !managerEmail.isBlank()) {
                Optional<User> managerUser = userRepository.findByEmail(managerEmail);
                if (managerUser.isPresent()) {
                    return managerUser.get().getId();
                }
            }
        }

        Optional<User> byEmail = userRepository.findByEmail(managerReference);
        if (byEmail.isPresent()) {
            return byEmail.get().getId();
        }

        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unable to resolve manager for this department");
    }
}
