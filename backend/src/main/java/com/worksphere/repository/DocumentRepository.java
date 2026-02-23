package com.worksphere.repository;

import com.worksphere.model.EmployeeDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentRepository extends MongoRepository<EmployeeDocument, String> {
    List<EmployeeDocument> findByType(String type);
    List<EmployeeDocument> findByUploadedBy(String uploadedBy);
    List<EmployeeDocument> findByTypeAndAccessLevel(String type, String accessLevel);
}
