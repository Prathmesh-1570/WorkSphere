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
@Document(collection = "tasks")
public class TaskRecord {

    @Id
    private String id;

    private String companyId;
    private String employeeId;
    private String title;
    private String details;
    private String status;
    private String priority;
    private String deadline;
    private String comments;
    private String uploadUrl;
    private String attachmentName;
    private String lastUpdatedAt;
}