package com.cts.repository;

import com.cts.entity.TripLog;
import com.cts.enums.TripLogStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TripLogRepository extends JpaRepository<TripLog, Long> {

    // Find all trip logs for a specific driver
    List<TripLog> findByDriverDriverId(Long driverId);

    // Find all trip logs for a specific vehicle
    List<TripLog> findByVehicleVehicleId(Long vehicleId);

    // Find all trip logs for a specific route
    List<TripLog> findByRouteRouteId(Long routeId);

    // Find all trip logs by status
    List<TripLog> findByStatus(TripLogStatus status);
}