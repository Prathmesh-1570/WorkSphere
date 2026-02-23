package com.worksphere.repository;

import com.worksphere.entity.PortalNotification;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PortalNotificationRepository extends MongoRepository<PortalNotification, String> {
    List<PortalNotification> findByCompanyIdOrderByCreatedAtDesc(String companyId);
    List<PortalNotification> findByEmployeeIdOrderByCreatedAtDesc(String employeeId);
    List<PortalNotification> findByEmployeeIdInOrderByCreatedAtDesc(List<String> employeeIds);
}
