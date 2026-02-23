package com.worksphere.service;

import com.worksphere.model.Attendance;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceService {
    Attendance createAttendance(Attendance attendance);
    Optional<Attendance> getAttendanceById(String id);
    List<Attendance> getAllAttendances();
    List<Attendance> getAttendancesByUserId(String userId);
    Optional<Attendance> getAttendanceByUserIdAndDate(String userId, LocalDate date);
    Attendance updateAttendance(String id, Attendance attendance);
    void deleteAttendance(String id);
    Attendance checkIn(String userId);
    Attendance checkOut(String userId);
}
