package com.worksphere.entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "requests")
public class PortalRequest {

    @Id
    private String id;

    private String companyId;
    private String employeeId;
    private String type;
    private String details;
    private String attachmentUrl;
    private String attachmentName;
    private String status;
    private String assignedManagerId;
    private String assignedEmployeeId;
    private String assignedEmployeeName;
    private String taskId;
    private String taskStatus;
    private String taskComments;

    @Builder.Default
    private Instant createdAt = Instant.now();
}