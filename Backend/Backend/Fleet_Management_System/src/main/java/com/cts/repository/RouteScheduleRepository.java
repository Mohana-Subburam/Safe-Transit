package com.cts.repository;

import com.cts.entity.RouteSchedule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RouteScheduleRepository extends JpaRepository<RouteSchedule, Long> {

    // Find schedules by route + vehicle (for TripLog → Schedule cascade)
    List<RouteSchedule> findByRouteRouteIdAndVehicleVehicleId(int routeId, Long vehicleId);
}