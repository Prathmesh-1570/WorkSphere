package com.worksphere.service.impl;

import com.worksphere.model.Leave;
import com.worksphere.repository.LeaveRepository;
import com.worksphere.service.LeaveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

@Service
public class LeaveServiceImpl implements LeaveService {

    @Autowired
    private LeaveRepository leaveRepository;

    @Override
    public Leave createLeave(Leave leave) {
        // Calculate days if not provided
        if (leave.getDays() == null && leave.getFromDate() != null && leave.getToDate() != null) {
            long days = ChronoUnit.DAYS.between(leave.getFromDate(), leave.getToDate()) + 1;
            leave.setDays((int) days);
        }
        
        // Set default status if not provided
        if (leave.getStatus() == null) {
            leave.setStatus("Pending");
        }
        
        // Set applied date to today
        if (leave.getAppliedDate() == null) {
            leave.setAppliedDate(LocalDate.now());
        }
        
        return leaveRepository.save(leave);
    }

    @Override
    public Optional<Leave> getLeaveById(String id) {
        return leaveRepository.findById(id);
    }

    @Override
    public List<Leave> getAllLeaves() {
        return leaveRepository.findAll();
    }

    @Override
    public List<Leave> getLeavesByUserId(String userId) {
        return leaveRepository.findByUserIdOrderByFromDateDesc(userId);
    }

    @Override
    public Leave updateLeave(String id, Leave leave) {
        Optional<Leave> existingLeave = leaveRepository.findById(id);
        if (existingLeave.isPresent()) {
            Leave updated = existingLeave.get();
            updated.setUserId(leave.getUserId());
            updated.setType(leave.getType());
            updated.setFromDate(leave.getFromDate());
            updated.setToDate(leave.getToDate());
            updated.setDays(leave.getDays());
            updated.setReason(leave.getReason());
            updated.setStatus(leave.getStatus());
            return leaveRepository.save(updated);
        }
        throw new RuntimeException("Leave not found with id: " + id);
    }

    @Override
    public void deleteLeave(String id) {
        leaveRepository.deleteById(id);
    }

    @Override
    public Leave approveLeave(String id) {
        Optional<Leave> existingLeave = leaveRepository.findById(id);
        if (existingLeave.isPresent()) {
            Leave leave = existingLeave.get();
            leave.setStatus("Approved");
            return leaveRepository.save(leave);
        }
        throw new RuntimeException("Leave not found with id: " + id);
    }

    @Override
    public Leave rejectLeave(String id) {
        Optional<Leave> existingLeave = leaveRepository.findById(id);
        if (existingLeave.isPresent()) {
            Leave leave = existingLeave.get();
            leave.setStatus("Rejected");
            return leaveRepository.save(leave);
        }
        throw new RuntimeException("Leave not found with id: " + id);
    }
}
