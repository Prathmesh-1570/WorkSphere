package com.worksphere.repository;

import com.worksphere.entity.PermissionRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PermissionRecordRepository extends MongoRepository<PermissionRecord, String> {
    List<PermissionRecord> findByCompanyIdOrderByRoleNameAsc(String companyId);
    java.util.Optional<PermissionRecord> findByCompanyIdAndRoleNameIgnoreCase(String companyId, String roleName);
    void deleteByCompanyIdAndRoleNameIgnoreCase(String companyId, String roleName);
}
