package com.worksphere.repository;

import com.worksphere.entity.ScheduleRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ScheduleRecordRepository extends MongoRepository<ScheduleRecord, String> {
    List<ScheduleRecord> findAllByOrderByDateDesc();
}
