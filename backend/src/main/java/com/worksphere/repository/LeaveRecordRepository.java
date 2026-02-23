package com.worksphere.repository;

import com.worksphere.entity.LeaveRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface LeaveRecordRepository extends MongoRepository<LeaveRecord, String> {
    List<LeaveRecord> findByEmployeeIdOrderByFromDateDesc(String employeeId);
    List<LeaveRecord> findByCompanyIdOrderByFromDateDesc(String companyId);
    List<LeaveRecord> findByEmployeeIdInAndStatusOrderByFromDateDesc(List<String> employeeIds, String status);
    List<LeaveRecord> findByEmployeeIdInOrderByFromDateDesc(List<String> employeeIds);
}
