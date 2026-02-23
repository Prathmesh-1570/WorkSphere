package com.worksphere.controller.portal;

import com.worksphere.dto.user.PasswordChangeRequestDto;
import com.worksphere.dto.user.UserResponseDto;
import com.worksphere.entity.User;
import com.worksphere.repository.DepartmentRepository;
import com.worksphere.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/portal/user")
@RequiredArgsConstructor
public class PortalUserController {

    private final UserRepository userRepository;
        private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;

    @GetMapping("/me")
    public UserResponseDto getCurrentUser(Authentication authentication) {
                User user = resolveCurrentUser(authentication);
                return toUserResponse(user);
    }

    @PutMapping("/me")
    public UserResponseDto updateCurrentUser(Authentication authentication, @RequestBody Map<String, Object> updates) {
                User user = resolveCurrentUser(authentication);

                if (updates == null || updates.isEmpty()) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No profile data provided");
                }

        // Update allowed fields
                if (updates.containsKey("name")) user.setName(readString(updates, "name"));
                if (updates.containsKey("phone")) user.setPhone(readString(updates, "phone"));
                if (updates.containsKey("alternatePhone")) user.setAlternatePhone(readString(updates, "alternatePhone"));
                if (updates.containsKey("designation")) user.setDesignation(readString(updates, "designation"));
                if (updates.containsKey("location")) user.setLocation(readString(updates, "location"));
                if (updates.containsKey("timezone")) user.setTimezone(readString(updates, "timezone"));
                if (updates.containsKey("address")) user.setAddress(readString(updates, "address"));
                if (updates.containsKey("bio")) user.setBio(readString(updates, "bio"));
                if (updates.containsKey("bankAccountName")) user.setBankAccountName(readString(updates, "bankAccountName"));
                if (updates.containsKey("bankName")) user.setBankName(readString(updates, "bankName"));
                if (updates.containsKey("bankAccountNumber")) user.setBankAccountNumber(readString(updates, "bankAccountNumber"));
                if (updates.containsKey("bankIfscCode")) user.setBankIfscCode(readString(updates, "bankIfscCode"));
                if (updates.containsKey("roleId") || updates.containsKey("role")) {
                        String requestedRole = updates.containsKey("roleId")
                                        ? readString(updates, "roleId")
                                        : readString(updates, "role");
                        String normalizedRole = normalizeRole(requestedRole);
                        user.setRoleId(normalizedRole);
                }

                if (updates.containsKey("email")) {
                        String requestedEmail = normalizeEmail(readString(updates, "email"));
                        if (requestedEmail == null) {
                                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email is required");
                        }
                        userRepository.findByEmail(requestedEmail)
                                        .filter(existing -> !existing.getId().equals(user.getId()))
                                        .ifPresent(existing -> {
                                                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
                                        });
                        user.setEmail(requestedEmail);
                }

                User saved;
                try {
                        saved = userRepository.save(user);
                } catch (DuplicateKeyException ex) {
                        throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
                }
        
        return toUserResponse(saved);
    }

    @PostMapping("/change-password")
    public Map<String, String> changePassword(
            Authentication authentication,
            @Valid @RequestBody PasswordChangeRequestDto request) {
                User user = resolveCurrentUser(authentication);

                if (user.getPassword() == null || user.getPassword().isBlank()) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password is not set for this account");
                }

        // Verify current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }

        // Update password
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return Map.of("message", "Password changed successfully");
    }

        private User resolveCurrentUser(Authentication authentication) {
                if (authentication == null || authentication.getName() == null || authentication.getName().isBlank()) {
                        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User context missing");
                }
                String email = normalizeEmail(authentication.getName());
                if (email == null) {
                        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid user context");
                }
                return userRepository.findByEmail(email)
                                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        }

        private String readString(Map<String, Object> source, String key) {
                Object value = source.get(key);
                if (value == null) return null;
                return String.valueOf(value).trim();
        }

        private String normalizeEmail(String value) {
                if (value == null) return null;
                String email = value.trim().toLowerCase();
                return email.isBlank() ? null : email;
        }

        private String normalizeRole(String value) {
                if (value == null || value.isBlank()) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role is required");
                }
                String normalized = value.trim().toUpperCase();
                if (!normalized.equals("ADMIN") && !normalized.equals("MANAGER") && !normalized.equals("EMPLOYEE")) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role must be ADMIN, MANAGER, or EMPLOYEE");
                }
                return normalized;
        }

        private UserResponseDto toUserResponse(User user) {
                return UserResponseDto.builder()
                        .id(user.getId())
                        .name(user.getName())
                        .email(user.getEmail())
                        .phone(user.getPhone())
                        .alternatePhone(user.getAlternatePhone())
                        .designation(user.getDesignation())
                        .location(user.getLocation())
                        .timezone(user.getTimezone())
                        .address(user.getAddress())
                        .bio(user.getBio())
                        .bankAccountName(user.getBankAccountName())
                        .bankName(user.getBankName())
                        .bankAccountNumber(user.getBankAccountNumber())
                        .bankIfscCode(user.getBankIfscCode())
                        .roleId(user.getRoleId())
                        .department(resolveDepartmentName(user.getDepartmentId()))
                        .departmentId(user.getDepartmentId())
                        .status(user.getStatus())
                        .createdAt(user.getCreatedAt())
                        .build();
        }

        private String resolveDepartmentName(String departmentIdOrName) {
                if (departmentIdOrName == null || departmentIdOrName.isBlank()) {
                        return null;
                }

                return departmentRepository.findById(departmentIdOrName)
                                .map(com.worksphere.entity.Department::getName)
                                .orElseGet(() -> departmentRepository.findAll().stream()
                                                .filter(department -> department.getName() != null && department.getName().equalsIgnoreCase(departmentIdOrName))
                                                .map(com.worksphere.entity.Department::getName)
                                                .findFirst()
                                                .orElse(departmentIdOrName));
        }
}
