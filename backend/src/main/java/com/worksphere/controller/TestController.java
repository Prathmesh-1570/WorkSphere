package com.worksphere.controller;

import com.worksphere.entity.Assignment;
import com.worksphere.entity.Comment;
import com.worksphere.entity.Department;
import com.worksphere.entity.Notification;
import com.worksphere.entity.Request;
import com.worksphere.entity.Role;
import com.worksphere.entity.User;
import com.worksphere.repository.AssignmentRepository;
import com.worksphere.repository.CommentRepository;
import com.worksphere.repository.DepartmentRepository;
import com.worksphere.repository.NotificationRepository;
import com.worksphere.repository.RequestRepository;
import com.worksphere.repository.RoleRepository;
import com.worksphere.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class TestController {

    private final RoleRepository roleRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final RequestRepository requestRepository;
    private final AssignmentRepository assignmentRepository;
    private final CommentRepository commentRepository;
    private final NotificationRepository notificationRepository;

    @GetMapping("/test")
    public Map<String, Object> testDatabaseConnection() {
    Role role = roleRepository.findAll().stream().findFirst().orElseGet(() ->
        roleRepository.save(Role.builder()
            .name("Admin")
            .description("System administrator")
            .build()));

    Department department = departmentRepository.findAll().stream().findFirst().orElseGet(() ->
        departmentRepository.save(Department.builder()
            .name("IT")
            .managerId("manager-001")
            .description("Technology department")
            .createdAt(Instant.now())
            .build()));

    User user = userRepository.findByEmail("john.doe@worksphere.com").orElseGet(() ->
        userRepository.save(User.builder()
            .name("John Doe")
            .email("john.doe@worksphere.com")
            .password("password123")
            .phone("+10000000000")
            .roleId(role.getId())
            .departmentId(department.getId())
            .status("ACTIVE")
            .createdAt(Instant.now())
            .build()));

    Request request = requestRepository.findAll().stream().findFirst().orElseGet(() ->
        requestRepository.save(Request.builder()
            .title("Laptop Setup")
            .description("Need a new laptop configured")
            .priority("HIGH")
            .status("OPEN")
            .createdBy(user.getId())
            .assignedTo(user.getId())
            .deadline(Instant.now().plusSeconds(7L * 24 * 60 * 60))
            .createdAt(Instant.now())
            .build()));

    assignmentRepository.findAll().stream().findFirst().orElseGet(() ->
        assignmentRepository.save(Assignment.builder()
            .requestId(request.getId())
            .employeeId(user.getId())
            .assignedBy("admin")
            .assignedAt(Instant.now())
            .status("ASSIGNED")
            .build()));

    commentRepository.findAll().stream().findFirst().orElseGet(() ->
        commentRepository.save(Comment.builder()
            .requestId(request.getId())
            .userId(user.getId())
            .message("Request created for testing MongoDB connection")
            .createdAt(Instant.now())
            .build()));

    notificationRepository.findAll().stream().findFirst().orElseGet(() ->
        notificationRepository.save(Notification.builder()
            .userId(user.getId())
            .message("You have a new assignment")
            .type("INFO")
            .read(false)
            .createdAt(Instant.now())
            .build()));

        return Map.of(
                "database", "MongoDB Atlas",
                "connected", true,
        "message", "Sample data inserted/verified successfully",
        "rolesCount", roleRepository.count(),
        "departmentsCount", departmentRepository.count(),
                "usersCount", userRepository.count(),
        "requestsCount", requestRepository.count(),
        "assignmentsCount", assignmentRepository.count(),
        "commentsCount", commentRepository.count(),
        "notificationsCount", notificationRepository.count()
        );
    }
}
