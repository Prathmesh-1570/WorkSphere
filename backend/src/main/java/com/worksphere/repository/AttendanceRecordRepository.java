package com.worksphere.repository;

import com.worksphere.entity.AttendanceRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.time.LocalDate;
import java.util.List;

public interface AttendanceRecordRepository extends MongoRepository<AttendanceRecord, String> {
    List<AttendanceRecord> findByEmployeeIdOrderByDateDesc(String employeeId);
    List<AttendanceRecord> findByCompanyIdOrderByDateDesc(String companyId);
    List<AttendanceRecord> findByEmployeeIdInOrderByDateDesc(List<String> employeeIds);
    List<AttendanceRecord> findByEmployeeIdInAndDateBetweenOrderByDateDesc(List<String> employeeIds, LocalDate from, LocalDate to);
}
