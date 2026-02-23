package com.worksphere.controller.portal;

import com.worksphere.entity.DocumentRecord;
import com.worksphere.repository.DocumentRecordRepository;
import com.worksphere.security.PortalAccessGuard;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentsPortalController {

    private final DocumentRecordRepository documentRecordRepository;

    @GetMapping("/my-documents")
    public List<DocumentRecord> myDocuments(
            @RequestHeader("Authorization") String authorization,
            @RequestHeader("X-User-Id") String userId
    ) {
        PortalAccessGuard.validateToken(authorization);
        return documentRecordRepository.findByEmployeeIdOrSourceOrderByIdDesc(userId, "COMPANY");
    }

    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> upload(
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
