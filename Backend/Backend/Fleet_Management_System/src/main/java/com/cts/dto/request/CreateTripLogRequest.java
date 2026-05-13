package com.cts.dto.request;

import com.cts.enums.TripLogStatus;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateTripLogRequest {

    @NotNull(message = "Vehicle ID is required")
    private Long vehicleId;

    @NotNull(message = "Driver ID is required")
    private Long driverId;

    @NotNull(message = "Route ID is required")
    private Integer routeId;

    @NotNull(message = "Distance is required")
    private Double distanceKm;

    @NotNull(message = "Status is required")
    private TripLogStatus status;

    // Required when status is COMPLETED or DELAYED
    private LocalDateTime startAt;

    // Required when status is COMPLETED or DELAYED
    private LocalDateTime endAt;

    // Required when status is DELAYED or CANCELLED
    private String notes;
}