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
@Document(collection = "notifications")
public class PortalNotification {

    @Id
    private String id;

    private String companyId;
    private String employeeId;
    private String message;
    private String type;
    private String createdAt;
    private Boolean read;
}