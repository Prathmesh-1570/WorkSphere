package com.worksphere.repository;

import com.worksphere.entity.TaskRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TaskRecordRepository extends MongoRepository<TaskRecord, String> {
    List<TaskRecord> findByEmployeeIdOrderByDeadlineAsc(String employeeId);
    List<TaskRecord> findByCompanyIdOrderByDeadlineAsc(String companyId);
    List<TaskRecord> findByEmployeeIdInOrderByDeadlineAsc(List<String> employeeIds);
}
