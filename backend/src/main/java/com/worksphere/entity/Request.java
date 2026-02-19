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
public class Request {

    @Id
    private String id;

    private String title;

    private String description;

    private String priority;

    private String status;

    private String createdBy;

    private String assignedTo;

    private Instant deadline;

    @Builder.Default
    private Instant createdAt = Instant.now();
}
