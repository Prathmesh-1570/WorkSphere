package com.worksphere.repository;

import com.worksphere.entity.AnnouncementRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface AnnouncementRecordRepository extends MongoRepository<AnnouncementRecord, String> {
	java.util.List<AnnouncementRecord> findByCompanyIdOrderByPostedAtDesc(String companyId);
}
