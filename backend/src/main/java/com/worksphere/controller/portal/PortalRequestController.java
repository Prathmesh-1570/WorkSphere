package com.worksphere.controller.portal;

import com.worksphere.entity.PortalRequest;
import com.worksphere.repository.PortalRequestRepository;
import com.worksphere.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/requests")
@RequiredArgsConstructor
public class PortalRequestController {

    private final PortalRequestRepository portalRequestRepository;
    private final UserRepository userRepository;

    @PostMapping("/create")
    public PortalRequest create(
            Authentication authentication,
            @RequestHeader(value = "X-Company-Id", required = false) String companyId,
            @RequestBody PortalRequest payload
    ) {
        String userId = resolveCurrentUserId(authentication);
        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User context missing.");
        }
        payload.setEmployeeId(userId);
        if (companyId != null && !companyId.isBlank()) {
            payload.setCompanyId(companyId);
        }
        payload.setStatus(payload.getStatus() == null ? "Pending" : payload.getStatus());
        return portalRequestRepository.save(payload);
    }

    @GetMapping("/my-requests")
    public List<PortalRequest> getMyRequests(
            Authentication authentication
    ) {
        String userId = resolveCurrentUserId(authentication);
        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User context missing.");
        }
        return portalRequestRepository.findByEmployeeIdOrderByIdDesc(userId);
    }

    @DeleteMapping("/cancel/{id}")
    public Map<String, String> cancel(
            Authentication authentication,
            @PathVariable String id
    ) {
        String userId = resolveCurrentUserId(authentication);
        if (userId == null || userId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User context missing.");
        }
        PortalRequest request = portalRequestRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Request not found"));

        if (!userId.equals(request.getEmployeeId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Employee can only cancel own requests.");
        }

        portalRequestRepository.deleteById(id);
        return Map.of("message", "Request cancelled");
    }

    @DeleteMapping("/admin/clear-all")
    public Map<String, Object> clearAllRequests() {
        long count = portalRequestRepository.count();
        portalRequestRepository.deleteAll();
        return Map.of("message", "All requests cleared", "deletedCount", count);
    }

    private String resolveCurrentUserId(Authentication authentication) {
        if (authentication == null || authentication.getName() == null || authentication.getName().isBlank()) {
            return null;
        }
        String email = authentication.getName();
        return userRepository.findByEmail(email).map(com.worksphere.entity.User::getId).orElse(null);
    }
}
