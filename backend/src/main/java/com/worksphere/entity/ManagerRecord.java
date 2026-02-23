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
@Document(collection = "managers")
public class ManagerRecord {

    @Id
    private String id;

    private String companyId;
    private String managerId;
    private String name;
    private String email;
    private String department;
    private java.util.List<String> teamMemberIds;
    private java.util.List<String> permissions;
    private Boolean active;
}
