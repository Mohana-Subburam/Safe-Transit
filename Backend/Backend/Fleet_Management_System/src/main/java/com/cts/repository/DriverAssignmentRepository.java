package com.cts.repository;

import com.cts.entity.DriverAssignment;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DriverAssignmentRepository extends JpaRepository<DriverAssignment, Long> {

    // Find all assignments for a specific driver
    List<DriverAssignment> findByDriverDriverId(Long driverId);

    // Find assignments by route + vehicle (for Schedule → Assignment cascade)
    List<DriverAssignment> findByRouteRouteIdAndVehicleVehicleId(int routeId, Long vehicleId);

    // Find assignment by driver + route + vehicle (for TripLog → Assignment cascade)
    Optional<DriverAssignment> findByDriverDriverIdAndRouteRouteIdAndVehicleVehicleId(
            Long driverId, int routeId, Long vehicleId);
}