package com.cts.service;

import com.cts.dto.request.CreateTripLogRequest;
import com.cts.dto.request.UpdateTripLogRequest;
import com.cts.dto.response.TripLogResponse;
import com.cts.entity.TripLog;

import java.util.List;

public interface TripLogService {

    TripLogResponse createTripLog(CreateTripLogRequest request);

    TripLogResponse updateTripLog(Long id, UpdateTripLogRequest request);

    TripLog deleteTripLog(Long id);

    List<TripLogResponse> getAllTripLogs();

    TripLogResponse getTripLogById(Long id);

    List<TripLogResponse> getTripLogsByDriver(Long driverId);

    List<TripLogResponse> getTripLogsByVehicle(Long vehicleId);

    List<TripLogResponse> getTripLogsByStatus(String status);
}