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
@Document(collection = "companies")
public class CompanyRecord {

    @Id
    private String id;

    private String companyId;
    private String companyName;
    private String logoUrl;
    private String timeZone;
    private String currency;
    private String attendanceRules;
    private String payrollRules;
    private String notificationSettings;
    private String emailTemplates;
}
