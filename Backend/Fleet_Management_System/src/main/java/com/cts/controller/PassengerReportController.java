package com.cts.controller;

import com.cts.api.APIResponse;
import com.cts.dto.request.CreatePassengerReportRequest;
import com.cts.dto.request.UpdatePassengerReportRequest;
import com.cts.dto.response.PassengerReportResponse;
import com.cts.service.PassengerReportService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/passenger-reports")
@RequiredArgsConstructor
public class PassengerReportController {

    private final PassengerReportService reportService;

    @PostMapping(value = "/report-{passengerId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<APIResponse<PassengerReportResponse>> createReport(
            @PathVariable Long passengerId,
            @Valid @RequestPart("request") CreatePassengerReportRequest request,
            @RequestPart("email") String email,
            @RequestPart(value = "photo", required = false) MultipartFile photo) {

        PassengerReportResponse response = reportService.createReport(passengerId, request, email, photo);

        APIResponse<PassengerReportResponse> apiResponse = new APIResponse<>(
                "success",
                "Report created",
                response
        );

        return ResponseEntity.ok(apiResponse);
    }

    @PutMapping(value = "/passengers/{passengerId}/reports/{reportId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<APIResponse<PassengerReportResponse>> updateReport(
            @PathVariable Long passengerId,
            @PathVariable Long reportId,
            @Valid @RequestPart("request") UpdatePassengerReportRequest request,
            @RequestPart("email") String email,
            @RequestPart(value = "photo", required = false) MultipartFile photo) {

        PassengerReportResponse response = reportService.updateReport(reportId, passengerId, request, email, photo);

        APIResponse<PassengerReportResponse> apiResponse = new APIResponse<>(
                "success",
                "Report updated successfully",
                response
        );

        return ResponseEntity.ok(apiResponse);
    }
    
    @PutMapping("/report-{reportId}/status")
    public ResponseEntity<APIResponse<PassengerReportResponse>> updateStatus(
            @PathVariable Long reportId,
            @RequestBody Map<String, String> body) {
 
        String status = body.get("status");
        PassengerReportResponse response = reportService.updateStatus(reportId, status);
 
        return ResponseEntity.ok(
                new APIResponse<>("success", "Report status updated successfully", response)
        );
    }

    @GetMapping("/passengerReport-getAll")
    public ResponseEntity<APIResponse<List<PassengerReportResponse>>> getAllReports() {
        List<PassengerReportResponse> reports = reportService.getAllReports();
        return ResponseEntity.ok(new APIResponse<>("success", "All reports fetched", reports));
    }

    @GetMapping("/report-{reportId}")
    public ResponseEntity<APIResponse<PassengerReportResponse>> getReportById(@PathVariable Long reportId) {
        PassengerReportResponse response = reportService.getReportById(reportId);
        return ResponseEntity.ok(new APIResponse<>("success", "Report found", response));
    }

    @GetMapping("/report-passengers-{passengerId}")
    public ResponseEntity<APIResponse<List<PassengerReportResponse>>> getReportsByPassengerId(
            @PathVariable Long passengerId) {

        List<PassengerReportResponse> responses = reportService.getReportsByPassengerId(passengerId);
        return ResponseEntity.ok(new APIResponse<>("success", "Reports for passenger fetched", responses));
    }

    @DeleteMapping("/report-delete-{reportId}")
    public ResponseEntity<APIResponse<String>> deleteReportById(@PathVariable Long reportId) {

        reportService.deleteReportById(reportId);

        return ResponseEntity.ok(new APIResponse<>("success", "Report deleted", null));
    }

}