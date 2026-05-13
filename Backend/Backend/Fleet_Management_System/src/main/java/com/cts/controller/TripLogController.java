package com.cts.controller;

import com.cts.api.APIResponse;
import com.cts.dto.request.CreateTripLogRequest;
import com.cts.dto.request.UpdateTripLogRequest;
import com.cts.dto.response.TripLogResponse;
import com.cts.entity.TripLog;
import com.cts.service.TripLogService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/trip-logs")
@RequiredArgsConstructor
public class TripLogController {

    private final TripLogService tripLogService;

    @PostMapping("/tripLog-create")
    public ResponseEntity<APIResponse<TripLogResponse>> createTripLog(
            @Valid @RequestBody CreateTripLogRequest request) {
        TripLogResponse response = tripLogService.createTripLog(request);
        return ResponseEntity.ok(new APIResponse<>(
                "success", "Trip log created successfully", response));
    }

    @PutMapping("/tripLog-update-{id}")
    public ResponseEntity<APIResponse<TripLogResponse>> updateTripLog(
            @PathVariable Long id,
            @Valid @RequestBody UpdateTripLogRequest request) {
        TripLogResponse response = tripLogService.updateTripLog(id, request);
        return ResponseEntity.ok(new APIResponse<>(
                "success", "Trip log updated successfully", response));
    }

    @DeleteMapping("/tripLog-delete-{id}")
    public ResponseEntity<APIResponse<TripLog>> deleteTripLog(
            @PathVariable Long id) {
        TripLog response = tripLogService.deleteTripLog(id);
        return ResponseEntity.ok(new APIResponse<>(
                "success", "Trip log deleted successfully", response));
    }

    @GetMapping("/tripLog-getAll")
    public ResponseEntity<APIResponse<List<TripLogResponse>>> getAllTripLogs() {
        List<TripLogResponse> response = tripLogService.getAllTripLogs();
        return ResponseEntity.ok(new APIResponse<>(
                "success", "Trip logs fetched successfully", response));
    }

    @GetMapping("/tripLogId-{id}")
    public ResponseEntity<APIResponse<TripLogResponse>> getTripLogById(
            @PathVariable Long id) {
        TripLogResponse response = tripLogService.getTripLogById(id);
        return ResponseEntity.ok(new APIResponse<>(
                "success", "Trip log fetched successfully", response));
    }

    @GetMapping("/driver-{driverId}")
    public ResponseEntity<APIResponse<List<TripLogResponse>>> getTripLogsByDriver(
            @PathVariable Long driverId) {
        List<TripLogResponse> response = tripLogService.getTripLogsByDriver(driverId);
        return ResponseEntity.ok(new APIResponse<>(
                "success", "Trip logs fetched successfully for driver", response));
    }

    @GetMapping("/vehicle-{vehicleId}")
    public ResponseEntity<APIResponse<List<TripLogResponse>>> getTripLogsByVehicle(
            @PathVariable Long vehicleId) {
        List<TripLogResponse> response = tripLogService.getTripLogsByVehicle(vehicleId);
        return ResponseEntity.ok(new APIResponse<>(
                "success", "Trip logs fetched successfully for vehicle", response));
    }

    @GetMapping("/status-{status}")
    public ResponseEntity<APIResponse<List<TripLogResponse>>> getTripLogsByStatus(
            @PathVariable String status) {
        List<TripLogResponse> response = tripLogService.getTripLogsByStatus(status);
        return ResponseEntity.ok(new APIResponse<>(
                "success", "Trip logs fetched successfully by status", response));
    }
}