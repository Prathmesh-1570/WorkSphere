package com.worksphere.repository;

import com.worksphere.entity.DocumentRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface DocumentRecordRepository extends MongoRepository<DocumentRecord, String> {
    List<DocumentRecord> findByEmployeeIdOrSourceOrderByIdDesc(String employeeId, String source);
    List<DocumentRecord> findByCompanyIdOrderByIdDesc(String companyId);
    List<DocumentRecord> findByEmployeeIdInOrderByIdDesc(List<String> employeeIds);
}
