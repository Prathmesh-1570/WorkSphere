package com.worksphere.service.impl;

import com.worksphere.model.Performance;
import com.worksphere.repository.PerformanceRepository;
import com.worksphere.service.PerformanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class PerformanceServiceImpl implements PerformanceService {

    @Autowired
    private PerformanceRepository performanceRepository;

    @Override
    public Performance createPerformance(Performance performance) {
        return performanceRepository.save(performance);
    }

    @Override
    public Optional<Performance> getPerformanceById(String id) {
        return performanceRepository.findById(id);
    }

    @Override
    public List<Performance> getAllPerformances() {
        return performanceRepository.findAll();
    }

    @Override
    public List<Performance> getPerformancesByUserId(String userId) {
        return performanceRepository.findByUserIdOrderByReviewDateDesc(userId);
    }

    @Override
    public Performance updatePerformance(String id, Performance performance) {
        Optional<Performance> existingPerformance = performanceRepository.findById(id);
        if (existingPerformance.isPresent()) {
            Performance updated = existingPerformance.get();
            updated.setUserId(performance.getUserId());
            updated.setPeriod(performance.getPeriod());
            updated.setScore(performance.getScore());
            updated.setGoalsAchieved(performance.getGoalsAchieved());
            updated.setManagerRating(performance.getManagerRating());
            updated.setFeedback(performance.getFeedback());
            updated.setReviewDate(performance.getReviewDate());
            return performanceRepository.save(updated);
        }
        throw new RuntimeException("Performance not found with id: " + id);
    }

    @Override
    public void deletePerformance(String id) {
        performanceRepository.deleteById(id);
    }
}
