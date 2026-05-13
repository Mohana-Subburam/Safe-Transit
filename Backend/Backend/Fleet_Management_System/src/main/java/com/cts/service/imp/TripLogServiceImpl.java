package com.cts.service.imp;

import com.cts.dto.request.CreateTripLogRequest;
import com.cts.dto.request.UpdateTripLogRequest;
import com.cts.dto.response.TripLogResponse;
import com.cts.entity.Driver;
import com.cts.entity.DriverAssignment;
import com.cts.entity.Route;
import com.cts.entity.RouteSchedule;
import com.cts.entity.TripLog;
import com.cts.entity.Vehicle;
import com.cts.enums.DriverAssignmentStatus;
import com.cts.enums.RouteScheduleStatus;
import com.cts.enums.TripLogStatus;
import com.cts.exception.NotExistException;
import com.cts.mapper.TripLogMapper;
import com.cts.repository.DriverAssignmentRepository;
import com.cts.repository.DriverRepository;
import com.cts.repository.RouteRepository;
import com.cts.repository.RouteScheduleRepository;
import com.cts.repository.TripLogRepository;
import com.cts.repository.VehicleRepository;
import com.cts.service.TripLogService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TripLogServiceImpl implements TripLogService {

    private final TripLogRepository          tripLogRepository;
    private final VehicleRepository          vehicleRepository;
    private final DriverRepository           driverRepository;
    private final RouteRepository            routeRepository;
    private final DriverAssignmentRepository driverAssignmentRepository;
    private final RouteScheduleRepository    routeScheduleRepository;

    @Override
    public TripLogResponse createTripLog(CreateTripLogRequest request) {
        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
                .orElseThrow(() -> new NotExistException("Vehicle not found with id: " + request.getVehicleId()));

        Driver driver = driverRepository.findById(request.getDriverId())
                .orElseThrow(() -> new NotExistException("Driver not found with id: " + request.getDriverId()));

        Route route = routeRepository.findById(request.getRouteId().intValue())
                .orElseThrow(() -> new NotExistException("Route not found with id: " + request.getRouteId()));

        TripLog tripLog = TripLogMapper.toEntity(request, vehicle, driver, route);
        TripLog saved   = tripLogRepository.save(tripLog);

        // ── Cascade: Trip STARTED/IN_PROGRESS → Assignment ACTIVE → Schedule ACTIVE ──
        if (saved.getStatus() == TripLogStatus.STARTED ||
            saved.getStatus() == TripLogStatus.IN_PROGRESS) {

            driverAssignmentRepository
                .findByDriverDriverIdAndRouteRouteIdAndVehicleVehicleId(
                        driver.getDriverId(),
                        route.getRouteId(),
                        vehicle.getVehicleId())
                .ifPresent(assignment -> {
                    assignment.setStatus(DriverAssignmentStatus.ACTIVE);
                    driverAssignmentRepository.save(assignment);

                    // Also activate matching PLANNED schedules
                    routeScheduleRepository
                        .findByRouteRouteIdAndVehicleVehicleId(
                                route.getRouteId(),
                                vehicle.getVehicleId())
                        .stream()
                        .filter(s -> s.getStatus() == RouteScheduleStatus.PLANNED ||
                                     s.getStatus() == RouteScheduleStatus.ACTIVE)
                        .forEach(s -> {
                            s.setStatus(RouteScheduleStatus.ACTIVE);
                            routeScheduleRepository.save(s);
                        });
                });
        }

        return TripLogMapper.toResponse(saved);
    }

    @Override
    public TripLogResponse updateTripLog(Long id, UpdateTripLogRequest request) {
        TripLog tripLog = tripLogRepository.findById(id)
                .orElseThrow(() -> new NotExistException("TripLog not found with id: " + id));

        Vehicle vehicle = request.getVehicleId() != null
                ? vehicleRepository.findById(request.getVehicleId())
                    .orElseThrow(() -> new NotExistException("Vehicle not found with id: " + request.getVehicleId()))
                : null;

        Driver driver = request.getDriverId() != null
                ? driverRepository.findById(request.getDriverId())
                    .orElseThrow(() -> new NotExistException("Driver not found with id: " + request.getDriverId()))
                : null;

        Route route = request.getRouteId() != null
                ? routeRepository.findById(request.getRouteId().intValue())
                    .orElseThrow(() -> new NotExistException("Route not found with id: " + request.getRouteId()))
                : null;

        TripLogMapper.updateEntity(tripLog, request, vehicle, driver, route);
        TripLog updated = tripLogRepository.save(tripLog);

        // ── Cascade: TripLog → Assignment → Schedule ──────
        TripLogStatus newStatus = updated.getStatus();

        if (newStatus == TripLogStatus.COMPLETED || newStatus == TripLogStatus.CANCELLED) {

            Long driverId  = updated.getDriver().getDriverId();
            int  routeId   = updated.getRoute().getRouteId();
            Long vehicleId = updated.getVehicle().getVehicleId();

            // Step 1: Find and update the related assignment
            driverAssignmentRepository
                .findByDriverDriverIdAndRouteRouteIdAndVehicleVehicleId(
                        driverId, routeId, vehicleId)
                .ifPresent(assignment -> {
                    DriverAssignmentStatus assignStatus =
                            newStatus == TripLogStatus.COMPLETED
                                    ? DriverAssignmentStatus.COMPLETED
                                    : DriverAssignmentStatus.CANCELLED;
                    assignment.setStatus(assignStatus);
                    driverAssignmentRepository.save(assignment);

                    // Step 2: If COMPLETED → find and complete the schedule too
                    if (newStatus == TripLogStatus.COMPLETED) {
                        routeScheduleRepository
                            .findByRouteRouteIdAndVehicleVehicleId(routeId, vehicleId)
                            .stream()
                            .filter(s -> s.getStatus() == RouteScheduleStatus.ACTIVE)
                            .forEach(s -> {
                                s.setStatus(RouteScheduleStatus.COMPLETED);
                                routeScheduleRepository.save(s);
                            });
                    }
                });
        }

        return TripLogMapper.toResponse(updated);
    }

    @Override
    public TripLog deleteTripLog(Long id) {
        TripLog tripLog = tripLogRepository.findById(id)
                .orElseThrow(() -> new NotExistException("TripLog not found with id: " + id));
        tripLogRepository.deleteById(id);
        return tripLog;
    }

    @Override
    public List<TripLogResponse> getAllTripLogs() {
        return tripLogRepository.findAll()
                .stream()
                .map(TripLogMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public TripLogResponse getTripLogById(Long id) {
        TripLog tripLog = tripLogRepository.findById(id)
                .orElseThrow(() -> new NotExistException("TripLog not found with id: " + id));
        return TripLogMapper.toResponse(tripLog);
    }

    @Override
    public List<TripLogResponse> getTripLogsByDriver(Long driverId) {
        return tripLogRepository.findByDriverDriverId(driverId)
                .stream()
                .map(TripLogMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<TripLogResponse> getTripLogsByVehicle(Long vehicleId) {
        return tripLogRepository.findByVehicleVehicleId(vehicleId)
                .stream()
                .map(TripLogMapper::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<TripLogResponse> getTripLogsByStatus(String status) {
        TripLogStatus tripLogStatus = TripLogStatus.valueOf(status.toUpperCase());
        return tripLogRepository.findByStatus(tripLogStatus)
                .stream()
                .map(TripLogMapper::toResponse)
                .collect(Collectors.toList());
    }
}