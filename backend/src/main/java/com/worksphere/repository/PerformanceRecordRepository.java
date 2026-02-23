package com.worksphere.repository;

import com.worksphere.entity.PerformanceRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PerformanceRecordRepository extends MongoRepository<PerformanceRecord, String> {
    List<PerformanceRecord> findByCompanyIdOrderByPeriodDesc(String companyId);
    List<PerformanceRecord> findByEmployeeIdInOrderByPeriodDesc(List<String> employeeIds);
}
