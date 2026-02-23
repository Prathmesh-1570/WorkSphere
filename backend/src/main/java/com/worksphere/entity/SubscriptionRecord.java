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
@Document(collection = "subscriptions")
public class SubscriptionRecord {

    @Id
    private String id;

    private String companyId;
    private String planName;
    private java.util.List<String> enabledModules;
    private Integer employeeLimit;
    private Integer managerLimit;
    private Integer currentEmployees;
    private Integer currentManagers;
    private String status;
}
