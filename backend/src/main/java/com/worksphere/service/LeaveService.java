package com.worksphere.service;

import com.worksphere.model.Leave;
import java.util.List;
import java.util.Optional;

public interface LeaveService {
    Leave createLeave(Leave leave);
    Optional<Leave> getLeaveById(String id);
    List<Leave> getAllLeaves();
    List<Leave> getLeavesByUserId(String userId);
    Leave updateLeave(String id, Leave leave);
    void deleteLeave(String id);
    Leave approveLeave(String id);
    Leave rejectLeave(String id);
}
