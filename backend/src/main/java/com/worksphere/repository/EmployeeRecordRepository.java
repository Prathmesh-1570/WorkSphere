package com.worksphere.repository;

import com.worksphere.entity.EmployeeRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface EmployeeRecordRepository extends MongoRepository<EmployeeRecord, String> {
    Optional<EmployeeRecord> findByEmployeeId(String employeeId);
    Optional<EmployeeRecord> findByEmail(String email);
    Optional<EmployeeRecord> findByCompanyIdAndEmployeeId(String companyId, String employeeId);
    List<EmployeeRecord> findByCompanyIdOrderByNameAsc(String companyId);
    List<EmployeeRecord> findByCompanyIdAndRoleIgnoreCaseOrderByNameAsc(String companyId, String role);
    List<EmployeeRecord> findByManagerIdOrderByNameAsc(String managerId);
    List<EmployeeRecord> findByCompanyIdAndDepartmentOrderByNameAsc(String companyId, String department);
}
