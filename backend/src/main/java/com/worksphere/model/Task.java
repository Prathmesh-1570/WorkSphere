package com.worksphere.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDate;

@Document(collection = "tasks")
public class Task {
    
    @Id
    private String id;
    private String title;
    private String description;
    private String userId; // Assigned employee
    private String assignedBy; // Manager/Admin who assigned
    private LocalDate deadline;
    private String status; // Pending, In Progress, Completed, Overdue
    private String priority; // Low, Medium, High
    private String category;
    
    public Task() {
    }
    
    public Task(String title, String description, String userId, String assignedBy,
               LocalDate deadline, String status, String priority, String category) {
        this.title = title;
        this.description = description;
        this.userId = userId;
        this.assignedBy = assignedBy;
        this.deadline = deadline;
        this.status = status;
        this.priority = priority;
        this.category = category;
    }
    
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
    }
    
    public String getTitle() {
        return title;
    }
    
    public void setTitle(String title) {
        this.title = title;
    }
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public String getUserId() {
        return userId;
    }
    
    public void setUserId(String userId) {
        this.userId = userId;
    }
    
    public String getAssignedBy() {
        return assignedBy;
    }
    
    public void setAssignedBy(String assignedBy) {
        this.assignedBy = assignedBy;
    }
    
    public LocalDate getDeadline() {
        return deadline;
    }
    
    public void setDeadline(LocalDate deadline) {
        this.deadline = deadline;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    public String getPriority() {
        return priority;
    }
    
    public void setPriority(String priority) {
        this.priority = priority;
    }
    
    public String getCategory() {
        return category;
    }
    
    public void setCategory(String category) {
        this.category = category;
    }
}
