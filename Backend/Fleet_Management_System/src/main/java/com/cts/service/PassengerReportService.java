package com.cts.service;

import java.util.List;

import org.springframework.web.multipart.MultipartFile;

import com.cts.dto.request.CreatePassengerReportRequest;
import com.cts.dto.request.UpdatePassengerReportRequest;
import com.cts.dto.response.PassengerReportResponse;

public interface PassengerReportService {

	PassengerReportResponse createReport(Long passengerId, CreatePassengerReportRequest request, String email, MultipartFile photo);
	PassengerReportResponse updateReport(Long reportId, Long passengerId, UpdatePassengerReportRequest request, String email, MultipartFile photo);
	PassengerReportResponse getReportById(Long reportId);
	PassengerReportResponse updateStatus(Long reportId, String status);
	List<PassengerReportResponse> getAllReports();
	List<PassengerReportResponse> getReportsByPassengerId(Long passengerId);
	void deleteReportById(Long reportId);

}