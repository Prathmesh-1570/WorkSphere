package com.worksphere.security;

import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

public final class PortalAccessGuard {

    private PortalAccessGuard() {
    }

    public static void validateToken(String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ") || authorizationHeader.length() < 16) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token/session validation failed.");
        }
    }

    public static String resolveEmployeeId(String headerUserId, String requestedEmployeeId) {
        return (requestedEmployeeId == null || requestedEmployeeId.isBlank()) ? headerUserId : requestedEmployeeId;
    }

    public static void validateEmployeeOwnData(String roleHeader, String headerUserId, String targetEmployeeId) {
        String role = roleHeader == null ? "EMPLOYEE" : roleHeader.toUpperCase();
        if ("EMPLOYEE".equals(role) && targetEmployeeId != null && !targetEmployeeId.equals(headerUserId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Employee can only access own data.");
        }
    }

    public static void validateManagerRole(String roleHeader) {
        String role = roleHeader == null ? "" : roleHeader.toUpperCase();
        if (!"MANAGER".equals(role) && !"ADMIN".equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Manager role required.");
        }
    }

    public static void validateAdminRole(String roleHeader) {
        String role = roleHeader == null ? "" : roleHeader.toUpperCase();
        if (!"ADMIN".equals(role)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin role required.");
        }
    }

    public static void validateCompanyScope(String companyId) {
        if (companyId == null || companyId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Company context is required.");
        }
    }

    public static void validateManagerTeamAccess(String targetEmployeeId, java.util.Set<String> teamEmployeeIds) {
        if (targetEmployeeId == null || !teamEmployeeIds.contains(targetEmployeeId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Manager can only access their team data.");
        }
    }

    public static void validateUpload(String contentType, long sizeBytes) {
        if (sizeBytes > 5 * 1024 * 1024) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File too large. Max allowed is 5MB.");
        }

        if (contentType == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid file type.");
        }

        boolean allowed = contentType.contains("pdf") || contentType.contains("image") || contentType.contains("msword")
                || contentType.contains("officedocument");
        if (!allowed) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported file type.");
        }
    }
}
