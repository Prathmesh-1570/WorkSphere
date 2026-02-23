package com.worksphere.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "payroll")
public class PayrollRecord {

    @Id
    private String id;

    private String companyId;
    private String employeeId;
    private String month;
    private Double grossSalary;
    private Double bonus;
    private Double tax;
    private Double reimbursement;
    private Double netSalary;
    private String payslipUrl;
}