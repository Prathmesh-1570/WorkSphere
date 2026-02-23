package com.worksphere.repository;

import com.worksphere.entity.TicketRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TicketRecordRepository extends MongoRepository<TicketRecord, String> {
    List<TicketRecord> findByEmployeeIdOrderByIdDesc(String employeeId);
}
