package com.cts.dto.response;

import com.cts.enums.TripLogStatus;
import lombok.*;

import java.time.Instant;
import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TripLogResponse {

    private Long tripId;

    private Long vehicleId;
    private String vehicleRegNumber;

    private Long driverId;
    private String driverName;

    private Integer routeId;
    private String routeName;

    private LocalDateTime startAt;
    private LocalDateTime endAt;

    private Double distanceKm;

    private String notes;

    private TripLogStatus status;

    private Instant createdAt;
    private Instant updatedAt;
}