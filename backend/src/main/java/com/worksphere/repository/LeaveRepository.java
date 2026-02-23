package com.worksphere.repository;

import com.worksphere.model.Leave;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LeaveRepository extends MongoRepository<Leave, String> {
    List<Leave> findByUserId(String userId);
    List<Leave> findByUserIdOrderByFromDateDesc(String userId);
    List<Leave> findByUserIdIn(List<String> userIds);
    List<Leave> findByUserIdInAndStatus(List<String> userIds, String status);
}
