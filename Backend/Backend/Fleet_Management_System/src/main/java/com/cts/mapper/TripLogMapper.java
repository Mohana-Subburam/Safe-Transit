package com.cts.mapper;

import com.cts.dto.request.CreateTripLogRequest;
import com.cts.dto.request.UpdateTripLogRequest;
import com.cts.dto.response.TripLogResponse;
import com.cts.entity.Driver;
import com.cts.entity.Route;
import com.cts.entity.TripLog;
import com.cts.entity.Vehicle;
import com.cts.enums.TripLogStatus;

public class TripLogMapper {

    // ── Create entity from request ────────────────────
    public static TripLog toEntity(
            CreateTripLogRequest request,
            Vehicle vehicle,
            Driver driver,
            Route route) {

        return TripLog.builder()
                .vehicle(vehicle)
                .driver(driver)
                .route(route)
                .distanceKm(request.getDistanceKm())
                .status(request.getStatus())
                .startAt(request.getStartAt())
                .endAt(request.getEndAt())
                .notes(request.getNotes())
                .build();
    }

    // ── Update entity from request ────────────────────
    public static void updateEntity(
            TripLog tripLog,
            UpdateTripLogRequest request,
            Vehicle vehicle,
            Driver driver,
            Route route) {

        if (vehicle != null)                 tripLog.setVehicle(vehicle);
        if (driver  != null)                 tripLog.setDriver(driver);
        if (route   != null)                 tripLog.setRoute(route);
        if (request.getDistanceKm() != null) tripLog.setDistanceKm(request.getDistanceKm());
        if (request.getStatus()     != null) tripLog.setStatus(request.getStatus());

        // Handle status-based fields
        TripLogStatus status = request.getStatus() != null
                ? request.getStatus() : tripLog.getStatus();

        if (status == TripLogStatus.COMPLETED || status == TripLogStatus.DELAYED) {
            tripLog.setStartAt(request.getStartAt());
            tripLog.setEndAt(request.getEndAt());
        } else {
            tripLog.setStartAt(null);
            tripLog.setEndAt(null);
        }

        if (status == TripLogStatus.DELAYED || status == TripLogStatus.CANCELLED) {
            tripLog.setNotes(request.getNotes());
        } else {
            tripLog.setNotes(null);
        }
    }

    // ── Map entity to response ────────────────────────
    public static TripLogResponse toResponse(TripLog tripLog) {
        return TripLogResponse.builder()
                .tripId(tripLog.getTripId())
                .vehicleId(tripLog.getVehicle().getVehicleId())
                .vehicleRegNumber(tripLog.getVehicle().getRegNumber())
                .driverId(tripLog.getDriver().getDriverId())
                .driverName(tripLog.getDriver().getName())
                .routeId(tripLog.getRoute().getRouteId())
                .routeName(tripLog.getRoute().getRouteName())
                .startAt(tripLog.getStartAt())
                .endAt(tripLog.getEndAt())
                .distanceKm(tripLog.getDistanceKm())
                .notes(tripLog.getNotes())
                .status(tripLog.getStatus())
                .createdAt(tripLog.getCreatedAt())
                .updatedAt(tripLog.getUpdatedAt())
                .build();
    }
}