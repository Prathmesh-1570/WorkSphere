package com.worksphere.service;

import com.worksphere.model.Performance;
import java.util.List;
import java.util.Optional;

public interface PerformanceService {
    Performance createPerformance(Performance performance);
    Optional<Performance> getPerformanceById(String id);
    List<Performance> getAllPerformances();
    List<Performance> getPerformancesByUserId(String userId);
    Performance updatePerformance(String id, Performance performance);
    void deletePerformance(String id);
}
