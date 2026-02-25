package com.worksphere.repository;

import com.worksphere.entity.ManagerRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ManagerRecordRepository extends MongoRepository<ManagerRecord, String> {
    List<ManagerRecord> findByCompanyIdOrderByNameAsc(String companyId);
    Optional<ManagerRecord> findByIdAndCompanyId(String id, String companyId);
    Optional<ManagerRecord> findByCompanyIdAndManagerId(String companyId, String managerId);
    Optional<ManagerRecord> findByEmailIgnoreCase(String email);
    Optional<ManagerRecord> findByManagerId(String managerId);
}
