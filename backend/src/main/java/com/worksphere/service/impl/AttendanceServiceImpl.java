package com.worksphere.service.impl;

import com.worksphere.model.Attendance;
import com.worksphere.repository.AttendanceRepository;
import com.worksphere.service.AttendanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Service
public class AttendanceServiceImpl implements AttendanceService {

    @Autowired
    private AttendanceRepository attendanceRepository;

    @Override
    public Attendance createAttendance(Attendance attendance) {
        return attendanceRepository.save(attendance);
    }

    @Override
    public Optional<Attendance> getAttendanceById(String id) {
        return attendanceRepository.findById(id);
    }

    @Override
    public List<Attendance> getAllAttendances() {
        return attendanceRepository.findAll();
    }

    @Override
    public List<Attendance> getAttendancesByUserId(String userId) {
        return attendanceRepository.findByUserIdOrderByDateDesc(userId);
    }

    @Override
    public Optional<Attendance> getAttendanceByUserIdAndDate(String userId, LocalDate date) {
        return attendanceRepository.findByUserIdAndDate(userId, date);
    }

    @Override
    public Attendance updateAttendance(String id, Attendance attendance) {
        Optional<Attendance> existingAttendance = attendanceRepository.findById(id);
        if (existingAttendance.isPresent()) {
            Attendance updated = existingAttendance.get();
            updated.setUserId(attendance.getUserId());
            updated.setDate(attendance.getDate());
            updated.setCheckIn(attendance.getCheckIn());
            updated.setCheckOut(attendance.getCheckOut());
            updated.setWorkHours(attendance.getWorkHours());
            updated.setStatus(attendance.getStatus());
            return attendanceRepository.save(updated);
        }
        throw new RuntimeException("Attendance not found with id: " + id);
    }

    @Override
    public void deleteAttendance(String id) {
        attendanceRepository.deleteById(id);
    }

    @Override
    public Attendance checkIn(String userId) {
        LocalDate today = LocalDate.now();
        Optional<Attendance> existingAttendance = attendanceRepository.findByUserIdAndDate(userId, today);
        
        if (existingAttendance.isPresent()) {
            throw new RuntimeException("Already checked in for today");
        }
        
        LocalTime checkInTime = LocalTime.now();
        String status = checkInTime.isAfter(LocalTime.of(9, 15)) ? "Late" : "Present";
        
        Attendance attendance = new Attendance();
        attendance.setUserId(userId);
        attendance.setDate(today);
        attendance.setCheckIn(checkInTime);
        attendance.setStatus(status);
        
        return attendanceRepository.save(attendance);
    }

    @Override
    public Attendance checkOut(String userId) {
        LocalDate today = LocalDate.now();
        Optional<Attendance> existingAttendance = attendanceRepository.findByUserIdAndDate(userId, today);
        
        if (!existingAttendance.isPresent()) {
            throw new RuntimeException("No check-in found for today");
        }
        
        Attendance attendance = existingAttendance.get();
        if (attendance.getCheckOut() != null) {
            throw new RuntimeException("Already checked out for today");
        }
        
        LocalTime checkOutTime = LocalTime.now();
        attendance.setCheckOut(checkOutTime);
        
        // Calculate work hours
        if (attendance.getCheckIn() != null) {
            Duration duration = Duration.between(attendance.getCheckIn(), checkOutTime);
            long hours = duration.toHours();
            long minutes = duration.toMinutes() % 60;
            attendance.setWorkHours(hours + "h " + minutes + "m");
        }
        
        return attendanceRepository.save(attendance);
    }
}
