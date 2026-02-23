package com.worksphere.service.impl;

import com.worksphere.model.EmployeeDocument;
import com.worksphere.repository.DocumentRepository;
import com.worksphere.service.DocumentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class DocumentServiceImpl implements DocumentService {

    @Autowired
    private DocumentRepository documentRepository;

    @Override
    public EmployeeDocument createDocument(EmployeeDocument document) {
        if (document.getUploadedAt() == null) {
            document.setUploadedAt(LocalDateTime.now());
        }
        return documentRepository.save(document);
    }

    @Override
    public Optional<EmployeeDocument> getDocumentById(String id) {
        return documentRepository.findById(id);
    }

    @Override
    public List<EmployeeDocument> getAllDocuments() {
        return documentRepository.findAll();
    }

    @Override
    public List<EmployeeDocument> getDocumentsByType(String type) {
        return documentRepository.findByType(type);
    }

    @Override
    public List<EmployeeDocument> getDocumentsByUploadedBy(String uploadedBy) {
        return documentRepository.findByUploadedBy(uploadedBy);
    }

    @Override
    public List<EmployeeDocument> getCompanyDocuments() {
        return documentRepository.findByTypeAndAccessLevel("Company", "Public");
    }

    @Override
    public EmployeeDocument updateDocument(String id, EmployeeDocument document) {
        Optional<EmployeeDocument> existingDocument = documentRepository.findById(id);
        if (existingDocument.isPresent()) {
            EmployeeDocument updated = existingDocument.get();
            updated.setName(document.getName());
            updated.setType(document.getType());
            updated.setCategory(document.getCategory());
            updated.setFileUrl(document.getFileUrl());
            updated.setAccessLevel(document.getAccessLevel());
            return documentRepository.save(updated);
        }
        throw new RuntimeException("Document not found with id: " + id);
    }

    @Override
    public void deleteDocument(String id) {
        documentRepository.deleteById(id);
    }
}
