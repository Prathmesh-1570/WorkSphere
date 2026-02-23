package com.worksphere.controller.portal;

import com.worksphere.entity.DocumentRecord;
import com.worksphere.entity.EmployeeRecord;
import com.worksphere.repository.DocumentRecordRepository;
import com.worksphere.repository.EmployeeRecordRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/employee")
@RequiredArgsConstructor
public class EmployeeProfileController {

    private final EmployeeRecordRepository employeeRecordRepository;
    private final DocumentRecordRepository documentRecordRepository;

    @GetMapping("/profile")
    public EmployeeRecord getProfile(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId,
            @RequestHeader(value = "X-Role", defaultValue = "EMPLOYEE") String role,
            @RequestParam(value = "employeeId", required = false) String requestedEmployeeId
    ) {
        PortalAccessGuard.validateToken(authorization);
        String targetEmployeeId = PortalAccessGuard.resolveEmployeeId(userId, requestedEmployeeId);
        PortalAccessGuard.validateEmployeeOwnData(role, userId, targetEmployeeId);

        return employeeRecordRepository.findByEmployeeId(targetEmployeeId)
                .orElse(EmployeeRecord.builder()
                        .employeeId(targetEmployeeId)
                        .name("Employee User")
                        .email("employee@worksphere.com")
                        .role("EMPLOYEE")
                        .department("Operations")
                        .build());
    }

    @PutMapping("/profile")
    public EmployeeRecord updateProfile(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId,
            @RequestHeader(value = "X-Role", defaultValue = "EMPLOYEE") String role,
            @RequestBody EmployeeRecord payload
    ) {
        PortalAccessGuard.validateToken(authorization);
        String targetEmployeeId = PortalAccessGuard.resolveEmployeeId(userId, payload.getEmployeeId());
        PortalAccessGuard.validateEmployeeOwnData(role, userId, targetEmployeeId);

        payload.setEmployeeId(targetEmployeeId);
        return employeeRecordRepository.save(payload);
    }

    @PostMapping(value = "/upload-document", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> uploadProfileDocument(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId,
            @RequestPart("file") MultipartFile file
    ) {
        PortalAccessGuard.validateToken(authorization);
        PortalAccessGuard.validateUpload(file.getContentType(), file.getSize());

        DocumentRecord saved = documentRecordRepository.save(DocumentRecord.builder()
                .employeeId(userId)
                .name(file.getOriginalFilename())
                .type(file.getContentType())
                .source("PERSONAL")
                .url("/files/" + UUID.randomUUID())
                .build());

        return Map.of("message", "Document uploaded", "documentId", saved.getId());
    }
}
