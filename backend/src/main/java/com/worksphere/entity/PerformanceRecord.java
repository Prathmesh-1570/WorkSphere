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
@Document(collection = "performance")
public class PerformanceRecord {

    @Id
    private String id;

    private String companyId;
    private String employeeId;
    private String period;
    private Double score;
    private String kpiSummary;
    private String goals;
    private String feedback;
    private String reviewerId;
}
