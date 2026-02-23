package com.worksphere.repository;

import com.worksphere.model.Performance;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PerformanceRepository extends MongoRepository<Performance, String> {
    List<Performance> findByUserId(String userId);
    List<Performance> findByUserIdOrderByReviewDateDesc(String userId);
}
