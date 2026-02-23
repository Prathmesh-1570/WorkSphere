package com.worksphere.controller.portal;

import com.worksphere.model.EmployeeDocument;
import com.worksphere.service.DocumentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/portal/documents")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
public class PortalDocumentController {

    @Autowired
    private DocumentService documentService;

    @GetMapping("/company")
    public ResponseEntity<List<EmployeeDocument>> getCompanyDocuments() {
        List<EmployeeDocument> documents = documentService.getCompanyDocuments();
        return ResponseEntity.ok(documents);
    }

    @GetMapping("/my-documents")
    public ResponseEntity<List<EmployeeDocument>> getMyDocuments(Authentication authentication) {
        String userId = authentication.getName();
        List<EmployeeDocument> documents = documentService.getDocumentsByUploadedBy(userId);
        return ResponseEntity.ok(documents);
    }

    @PostMapping("/upload")
    public ResponseEntity<EmployeeDocument> uploadDocument(@RequestBody EmployeeDocument document, 
                                                          Authentication authentication) {
        String userId = authentication.getName();
        document.setUploadedBy(userId);
        document.setType("Personal");
        document.setAccessLevel("Private");
        EmployeeDocument created = documentService.createDocument(document);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDocument(@PathVariable String id, Authentication authentication) {
        String userId = authentication.getName();
        
        EmployeeDocument document = documentService.getDocumentById(id)
                .orElseThrow(() -> new RuntimeException("Document not found"));
        
        // Verify the document belongs to the user
        if (!document.getUploadedBy().equals(userId)) {
            return ResponseEntity.status(403).build();
        }
        
        documentService.deleteDocument(id);
        return ResponseEntity.noContent().build();
    }
}
