package com.worksphere.repository;

import com.worksphere.entity.HolidayRecord;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface HolidayRecordRepository extends MongoRepository<HolidayRecord, String> {
    List<HolidayRecord> findByCompanyId(String companyId);
    List<HolidayRecord> findByCompanyIdOrderByDateAsc(String companyId);
}
