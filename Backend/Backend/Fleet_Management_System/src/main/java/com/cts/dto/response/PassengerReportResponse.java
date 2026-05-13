package com.cts.dto.response;

import lombok.*;
import java.time.LocalDateTime;
import com.cts.enums.AuditAction;

@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class PassengerReportResponse {

    private Long reportId;
    private Long passengerId;
    private String description;
    private String category;
    private AuditAction status;
    private Long scheduleId;
    private String photoPath;   // localStorage key sent back to frontend for display
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}