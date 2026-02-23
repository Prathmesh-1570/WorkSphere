package com.worksphere.controller.portal;

import com.worksphere.entity.ManagerRecord;
import com.worksphere.entity.PortalNotification;
import com.worksphere.entity.User;
import com.worksphere.repository.ManagerRecordRepository;
import com.worksphere.repository.PortalNotificationRepository;
import com.worksphere.repository.UserRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationsPortalController {

    private final PortalNotificationRepository portalNotificationRepository;
    private final UserRepository userRepository;
    private final ManagerRecordRepository managerRecordRepository;

    @GetMapping
    public List<PortalNotification> getNotifications(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId
    ) {
        PortalAccessGuard.validateToken(authorization);
        List<String> identifiers = resolveNotificationIdentifiers(userId);
        return portalNotificationRepository.findByEmployeeIdInOrderByCreatedAtDesc(identifiers);
    }

    @PatchMapping("/{id}/read")
    public Map<String, String> markNotificationAsRead(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId,
            @PathVariable String id
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalNotification notification = portalNotificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));

        List<String> identifiers = resolveNotificationIdentifiers(userId);

        if (notification.getEmployeeId() != null && !identifiers.contains(notification.getEmployeeId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot update this notification");
        }

        notification.setRead(Boolean.TRUE);
        portalNotificationRepository.save(notification);
        return Map.of("message", "Notification marked as read");
    }

    private List<String> resolveNotificationIdentifiers(String userId) {
        Set<String> identifiers = new LinkedHashSet<>();
        identifiers.add(userId);

        Optional<User> user = userRepository.findById(userId);
        if (user.isPresent()) {
            String email = user.map(User::getEmail).orElse(null);

            if (email != null && !email.isBlank()) {
                identifiers.add(email);
                managerRecordRepository.findByEmailIgnoreCase(email).ifPresent(record -> addManagerRecordIdentifiers(record, identifiers));
            }

            managerRecordRepository.findByManagerId(userId).ifPresent(record -> addManagerRecordIdentifiers(record, identifiers));
        }

        return new ArrayList<>(identifiers);
    }

    private void addManagerRecordIdentifiers(ManagerRecord record, Set<String> identifiers) {
        if (record == null) {
            return;
        }
        if (record.getId() != null && !record.getId().isBlank()) {
            identifiers.add(record.getId());
        }
        if (record.getManagerId() != null && !record.getManagerId().isBlank()) {
            identifiers.add(record.getManagerId());
        }
        if (record.getEmail() != null && !record.getEmail().isBlank()) {
            identifiers.add(record.getEmail());
        }
    }
}
