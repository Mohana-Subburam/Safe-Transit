package com.cts.dto.request;

import com.cts.enums.TripLogStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateTripLogRequest {

    private Long vehicleId;

    private Long driverId;

    private Integer routeId;

    private Double distanceKm;

    private TripLogStatus status;

    // Required when status is COMPLETED or DELAYED
    private LocalDateTime startAt;

    // Required when status is COMPLETED or DELAYED
    private LocalDateTime endAt;

    // Required when status is DELAYED or CANCELLED
    private String notes;
}