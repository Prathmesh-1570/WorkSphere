package com.worksphere.service;

import com.worksphere.model.EmployeeDocument;
import java.util.List;
import java.util.Optional;

public interface DocumentService {
    EmployeeDocument createDocument(EmployeeDocument document);
    Optional<EmployeeDocument> getDocumentById(String id);
    List<EmployeeDocument> getAllDocuments();
    List<EmployeeDocument> getDocumentsByType(String type);
    List<EmployeeDocument> getDocumentsByUploadedBy(String uploadedBy);
    List<EmployeeDocument> getCompanyDocuments();
    EmployeeDocument updateDocument(String id, EmployeeDocument document);
    void deleteDocument(String id);
}
