package com.worksphere.repository;

import com.worksphere.entity.SubscriptionRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface SubscriptionRecordRepository extends MongoRepository<SubscriptionRecord, String> {
    Optional<SubscriptionRecord> findByCompanyId(String companyId);
}
