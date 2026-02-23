package com.worksphere.repository;

import com.worksphere.model.Payroll;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PayrollRepository extends MongoRepository<Payroll, String> {
    List<Payroll> findByUserId(String userId);
    List<Payroll> findByUserIdOrderByMonthDesc(String userId);
    Optional<Payroll> findByUserIdAndMonth(String userId, String month);
    List<Payroll> findByUserIdIn(List<String> userIds);
    List<Payroll> findByUserIdInAndMonth(List<String> userIds, String month);
}
