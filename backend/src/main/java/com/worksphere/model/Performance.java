package com.worksphere.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDate;

@Document(collection = "performances")
public class Performance {
    
    @Id
    private String id;
    private String userId;
    private String period; // e.g., "Q1-2026"
    private Integer score; // 0-100
    private Integer goalsAchieved;
    private Double managerRating; // 0-5
    private String feedback;
    private LocalDate reviewDate;
    
    public Performance() {
    }
    
    public Performance(String userId, String period, Integer score, Integer goalsAchieved,
                      Double managerRating, String feedback, LocalDate reviewDate) {
        this.userId = userId;
        this.period = period;
        this.score = score;
        this.goalsAchieved = goalsAchieved;
        this.managerRating = managerRating;
        this.feedback = feedback;
        this.reviewDate = reviewDate;
    }
    
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
    }
    
    public String getUserId() {
        return userId;
    }
    
    public void setUserId(String userId) {
        this.userId = userId;
    }
    
    public String getPeriod() {
        return period;
    }
    
    public void setPeriod(String period) {
        this.period = period;
    }
    
    public Integer getScore() {
        return score;
    }
    
    public void setScore(Integer score) {
        this.score = score;
    }
    
    public Integer getGoalsAchieved() {
        return goalsAchieved;
    }
    
    public void setGoalsAchieved(Integer goalsAchieved) {
        this.goalsAchieved = goalsAchieved;
    }
    
    public Double getManagerRating() {
        return managerRating;
    }
    
    public void setManagerRating(Double managerRating) {
        this.managerRating = managerRating;
    }
    
    public String getFeedback() {
        return feedback;
    }
    
    public void setFeedback(String feedback) {
        this.feedback = feedback;
    }
    
    public LocalDate getReviewDate() {
        return reviewDate;
    }
    
    public void setReviewDate(LocalDate reviewDate) {
        this.reviewDate = reviewDate;
    }
}
