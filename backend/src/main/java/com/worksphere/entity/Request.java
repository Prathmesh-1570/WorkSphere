package com.worksphere.entity;

import com.worksphere.entity.enums.RequestPriority;
import com.worksphere.entity.enums.RequestStatus;
import jakarta.validation.constraints.NotBlank;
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
@Document(collection = "requests")
public class Request extends BaseEntity {

    @Id
    private String id;

    @NotBlank
    private String title;

    private String description;

    @NotBlank
    private String requesterId;

    private String assigneeId;

    @Builder.Default
    private RequestStatus status = RequestStatus.OPEN;

    @Builder.Default
    private RequestPriority priority = RequestPriority.MEDIUM;
}
