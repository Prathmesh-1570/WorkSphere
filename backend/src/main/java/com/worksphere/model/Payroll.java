package com.worksphere.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDate;

@Document(collection = "payrolls")
public class Payroll {
    
    @Id
    private String id;
    private String userId;
    private String month; // e.g., "2026-02"
    private Double grossSalary;
    private Double netSalary;
    private Double taxDeductions;
    private Double bonuses;
    private Double incentives;
    private String status; // Pending, Processed, Paid
    private LocalDate paymentDate;
    
    public Payroll() {
    }
    
    public Payroll(String userId, String month, Double grossSalary, Double netSalary,
                  Double taxDeductions, Double bonuses, Double incentives, 
                  String status, LocalDate paymentDate) {
        this.userId = userId;
        this.month = month;
        this.grossSalary = grossSalary;
        this.netSalary = netSalary;
        this.taxDeductions = taxDeductions;
        this.bonuses = bonuses;
        this.incentives = incentives;
        this.status = status;
        this.paymentDate = paymentDate;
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
    
    public String getMonth() {
        return month;
    }
    
    public void setMonth(String month) {
        this.month = month;
    }
    
    public Double getGrossSalary() {
        return grossSalary;
    }
    
    public void setGrossSalary(Double grossSalary) {
        this.grossSalary = grossSalary;
    }
    
    public Double getNetSalary() {
        return netSalary;
    }
    
    public void setNetSalary(Double netSalary) {
        this.netSalary = netSalary;
    }
    
    public Double getTaxDeductions() {
        return taxDeductions;
    }
    
    public void setTaxDeductions(Double taxDeductions) {
        this.taxDeductions = taxDeductions;
    }
    
    public Double getBonuses() {
        return bonuses;
    }
    
    public void setBonuses(Double bonuses) {
        this.bonuses = bonuses;
    }
    
    public Double getIncentives() {
        return incentives;
    }
    
    public void setIncentives(Double incentives) {
        this.incentives = incentives;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    public LocalDate getPaymentDate() {
        return paymentDate;
    }
    
    public void setPaymentDate(LocalDate paymentDate) {
        this.paymentDate = paymentDate;
    }
}
