package com.worksphere.controller.portal;

import com.worksphere.entity.TaskRecord;
import com.worksphere.entity.PortalNotification;
import com.worksphere.entity.PortalRequest;
import com.worksphere.repository.PortalNotificationRepository;
import com.worksphere.repository.PortalRequestRepository;
import com.worksphere.repository.TaskRecordRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;
import java.util.Map;

/**
 * TaskPortalController handles task management for assigned request work.
 * 
 * IMPORTANT: Task-to-Request Sync Pattern
 * ========================================
 * When a manager assigns a request to an employee:
 * 1. A TaskRecord is created with request details and attachment
 * 2. The request's taskId field is set to the TaskRecord ID
 * 3. Request status becomes "Assigned"
 * 
 * When employee updates task status/comments:
 * 1. Task is updated (status and comments)
 * 2. Request is found by taskId and synced (NOT a new request created)
 * 3. taskStatus and taskComments on request are updated
 * 4. Request status changes to "Completed" ONLY if task is "Completed"
 * 5. On completion, requester receives notification
 * 
 * This ensures:
 * - No duplicate requests are created
 * - Manager sees task updates via request.taskStatus and request.taskComments
 * - Requester employee sees their request status and work updates
 * - Clear audit trail: single request linked to single task
 */
@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskPortalController {

    private final TaskRecordRepository taskRecordRepository;
    private final PortalRequestRepository portalRequestRepository;
    private final PortalNotificationRepository portalNotificationRepository;

    @GetMapping("/my-tasks")
    public List<TaskRecord> myTasks(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId
    ) {
        PortalAccessGuard.validateToken(authorization);
        return taskRecordRepository.findByEmployeeIdOrderByDeadlineAsc(userId);
    }

    @PutMapping("/update-status/{id}")
    public TaskRecord updateStatus(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId,
            @PathVariable String id,
            @RequestBody Map<String, String> payload
    ) {
        PortalAccessGuard.validateToken(authorization);
        TaskRecord taskRecord = taskRecordRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        if (!userId.equals(taskRecord.getEmployeeId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Employee can only update own tasks.");
        }

        // Update task status and comments only - do not create new request
        String newStatus = payload.getOrDefault("status", taskRecord.getStatus());
        String newComments = payload.getOrDefault("comments", taskRecord.getComments());
        
        taskRecord.setStatus(newStatus);
        taskRecord.setComments(newComments);
        taskRecord.setLastUpdatedAt(java.time.LocalDateTime.now().toString());
        TaskRecord saved = taskRecordRepository.save(taskRecord);

        // IMPORTANT: Only sync to existing request - NEVER create a new request
        // Find the linked request by taskId and update only its task-related fields
        portalRequestRepository.findByTaskId(saved.getId()).ifPresentOrElse(
            request -> {
                // Sync task status and comments to existing request
                request.setTaskStatus(newStatus);
                request.setTaskComments(newComments);
                
                // Only change request Status to Completed when task is Completed
                // Status remains "Assigned" for all other task statuses (Pending, In Progress, Blocked)
                if ("Completed".equalsIgnoreCase(newStatus)) {
                    request.setStatus("Completed");
                }
                
                portalRequestRepository.save(request);

                // Send completion notification to requester employee
                if ("Completed".equalsIgnoreCase(newStatus)
                        && request.getEmployeeId() != null
                        && !request.getEmployeeId().isBlank()) {
                    PortalNotification notification = PortalNotification.builder()
                            .employeeId(request.getEmployeeId())
                            .type("REQUEST_COMPLETED")
                            .message("Your request has been completed.")
                            .createdAt(java.time.LocalDateTime.now().toString())
                            .read(Boolean.FALSE)
                            .build();
                    portalNotificationRepository.save(notification);
                }
            },
            () -> {
                // Warn if request not found but do NOT create new request
                // This should not happen if assignment was done properly
                System.err.println("WARNING: Task " + saved.getId() + " has no linked request via taskId");
            }
        );

        return saved;
    }
}
