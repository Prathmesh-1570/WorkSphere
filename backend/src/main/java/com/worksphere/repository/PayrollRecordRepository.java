package com.worksphere.repository;

import com.worksphere.entity.PayrollRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface PayrollRecordRepository extends MongoRepository<PayrollRecord, String> {
    List<PayrollRecord> findByEmployeeIdOrderByMonthDesc(String employeeId);
    Optional<PayrollRecord> findByEmployeeIdAndMonth(String employeeId, String month);
    List<PayrollRecord> findByCompanyIdOrderByMonthDesc(String companyId);
    List<PayrollRecord> findByEmployeeIdInOrderByMonthDesc(List<String> employeeIds);
}
