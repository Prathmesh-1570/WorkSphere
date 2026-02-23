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
@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String name;

    private String email;

    private String password;

    private String phone;

    private String alternatePhone;

    private String designation;

    private String location;

    private String timezone;

    private String address;

    private String bio;

    private String bankAccountName;

    private String bankName;

    private String bankAccountNumber;

    private String bankIfscCode;

    private String roleId;

    private String departmentId;

    private String status;

    @Builder.Default
    private Instant createdAt = Instant.now();
}
