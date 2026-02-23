package com.worksphere.repository;

import com.worksphere.entity.PortalRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PortalRequestRepository extends MongoRepository<PortalRequest, String> {
    List<PortalRequest> findByEmployeeIdOrderByIdDesc(String employeeId);
    List<PortalRequest> findByCompanyIdOrderByIdDesc(String companyId);
    List<PortalRequest> findByEmployeeIdInAndStatusOrderByIdDesc(List<String> employeeIds, String status);
    List<PortalRequest> findByEmployeeIdInOrderByIdDesc(List<String> employeeIds);
    List<PortalRequest> findByAssignedManagerIdOrderByIdDesc(String assignedManagerId);
    java.util.Optional<PortalRequest> findByTaskId(String taskId);
}
