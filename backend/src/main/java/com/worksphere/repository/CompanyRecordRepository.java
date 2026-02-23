package com.worksphere.repository;

import com.worksphere.entity.CompanyRecord;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface CompanyRecordRepository extends MongoRepository<CompanyRecord, String> {
    Optional<CompanyRecord> findByCompanyId(String companyId);
}
