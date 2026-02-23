package com.worksphere.controller.portal;

import com.worksphere.dto.auth.AuthLoginRequestDto;
import com.worksphere.dto.auth.AuthRegisterRequestDto;
import com.worksphere.dto.auth.AuthResponseDto;
import com.worksphere.dto.auth.AuthUserDto;
import com.worksphere.entity.User;
import com.worksphere.repository.DepartmentRepository;
import com.worksphere.repository.UserRepository;
import com.worksphere.security.jwt.JwtService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthPortalController {

    private static final String DEFAULT_PLAN = "all-in-one";

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthPortalController(UserRepository userRepository, DepartmentRepository departmentRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @PostMapping("/login")
    public AuthResponseDto login(@Valid @RequestBody AuthLoginRequestDto payload) {
        String email = normalize(payload.getEmail());
        String password = payload.getPassword();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        String encodedPassword = user.getPassword();
        if (encodedPassword == null || encodedPassword.isBlank() || !passwordEncoder.matches(password, encodedPassword)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        String role = normalizeRole(user.getRoleId());
        String token = jwtService.generateToken(user.getEmail(), Map.of("role", role));

        AuthUserDto responseUser = AuthUserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(role)
            .department(resolveDepartmentName(user.getDepartmentId()))
            .departmentId(user.getDepartmentId())
                .plan(DEFAULT_PLAN)
                .onboardingCompleted(true)
                .build();

        return AuthResponseDto.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .user(responseUser)
                .build();
    }

    @PostMapping("/register")
    public AuthResponseDto register(@Valid @RequestBody AuthRegisterRequestDto payload) {
        String name = payload.getName().trim();
        String email = normalize(payload.getEmail());
        String password = payload.getPassword();
        String role = normalizeRole(payload.getRole());

        if (!isAllowedRole(role)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role must be ADMIN, MANAGER, or EMPLOYEE.");
        }

        if (userRepository.findByEmail(email).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists.");
        }

        User user = User.builder()
                .name(name)
                .email(email)
                .password(passwordEncoder.encode(password))
                .roleId(role)
                .status("ACTIVE")
                .build();
        userRepository.save(user);

        String token = jwtService.generateToken(user.getEmail(), Map.of("role", role));
        AuthUserDto responseUser = AuthUserDto.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(role)
            .department(resolveDepartmentName(user.getDepartmentId()))
            .departmentId(user.getDepartmentId())
                .plan(DEFAULT_PLAN)
                .onboardingCompleted(true)
                .build();

        return AuthResponseDto.builder()
                .accessToken(token)
                .tokenType("Bearer")
                .user(responseUser)
                .build();
    }

    @PostMapping("/logout")
    public Map<String, String> logout() {
        return Map.of("message", "Logout successful");
    }

    private static String normalize(String value) {
        if (value == null) return null;
        String normalized = value.trim().toLowerCase();
        return normalized.isBlank() ? null : normalized;
    }

    private static String normalizeRole(String role) {
        return role == null ? "EMPLOYEE" : role.trim().toUpperCase();
    }

    private static boolean isAllowedRole(String role) {
        return Arrays.asList("ADMIN", "MANAGER", "EMPLOYEE").contains(role);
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
