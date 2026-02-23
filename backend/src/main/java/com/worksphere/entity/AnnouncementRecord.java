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
@Document(collection = "announcements")
public class AnnouncementRecord {

    @Id
    private String id;

    private String companyId;
    private String title;
    private String message;
    private String category;
    private String postedAt;
    private String postedById;
    private String postedByRole;
}