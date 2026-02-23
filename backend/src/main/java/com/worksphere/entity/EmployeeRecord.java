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
@Document(collection = "employees")
public class EmployeeRecord {

    @Id
    private String id;

    private String companyId;
    private String employeeId;
    private String name;
    private String email;
    private String role;
    private String managerId;
    private String department;
    private String phone;
    private String address;
    private String emergencyContact;
    private String emergencyPhone;
    private String bankAccountMasked;
    private String bankIfsc;
    private String profilePhotoUrl;
    private Boolean active;
}