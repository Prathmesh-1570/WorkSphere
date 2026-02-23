package com.worksphere.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDate;
import java.time.LocalTime;

@Document(collection = "attendances")
public class Attendance {
    
    @Id
    private String id;
    private String userId;
    private LocalDate date;
    private LocalTime checkIn;
    private LocalTime checkOut;
    private String workHours;
    private String status; // Present, Late, Absent, Half Day
    
    public Attendance() {
    }
    
    public Attendance(String userId, LocalDate date, LocalTime checkIn, LocalTime checkOut, 
                     String workHours, String status) {
        this.userId = userId;
        this.date = date;
        this.checkIn = checkIn;
        this.checkOut = checkOut;
        this.workHours = workHours;
        this.status = status;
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
    
    public LocalDate getDate() {
        return date;
    }
    
    public void setDate(LocalDate date) {
        this.date = date;
    }
    
    public LocalTime getCheckIn() {
        return checkIn;
    }
    
    public void setCheckIn(LocalTime checkIn) {
        this.checkIn = checkIn;
    }
    
    public LocalTime getCheckOut() {
        return checkOut;
    }
    
    public void setCheckOut(LocalTime checkOut) {
        this.checkOut = checkOut;
    }
    
    public String getWorkHours() {
        return workHours;
    }
    
    public void setWorkHours(String workHours) {
        this.workHours = workHours;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
}
