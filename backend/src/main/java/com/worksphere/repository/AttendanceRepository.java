package com.worksphere.repository;

import com.worksphere.model.Attendance;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRepository extends MongoRepository<Attendance, String> {
    List<Attendance> findByUserId(String userId);
    Optional<Attendance> findByUserIdAndDate(String userId, LocalDate date);
    List<Attendance> findByUserIdOrderByDateDesc(String userId);
    List<Attendance> findByUserIdIn(List<String> userIds);
    List<Attendance> findByUserIdInAndDate(List<String> userIds, LocalDate date);
}
