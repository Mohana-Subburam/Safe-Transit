// src/services/passengerServices.js
import axiosInstance from "../api/axiosConfig";

export const getPassengerProfile = () =>
  axiosInstance.get("/passengers/passenger-getAll");

export const getAllRoutes = () =>
  axiosInstance.get("/route/getAllRoutes");

export const getAllRouteSchedules = () =>
  axiosInstance.get("/route-schedules/schedule-getAll");

export const getMyReports = (passengerId) =>
  axiosInstance.get(`/passenger-reports/report-passengers-${passengerId}`);

// Sends multipart/form-data — request as JSON part + email + optional photo
export const createReport = (passengerId, data, email, photoFile) => {
  const formData = new FormData();
  formData.append("request", new Blob([JSON.stringify(data)], { type: "application/json" }));
  formData.append("email", email);
  if (photoFile) formData.append("photo", photoFile);

  return axiosInstance.post(
    `/passenger-reports/report-${passengerId}`,
    formData,
    { headers: { "Content-Type": undefined } }  // clears default JSON header so browser sets multipart correctly
  );
};

// Sends multipart/form-data — request as JSON part + email + optional photo
export const updateReport = (passengerId, reportId, data, email, photoFile) => {
  const formData = new FormData();
  formData.append("request", new Blob([JSON.stringify(data)], { type: "application/json" }));
  formData.append("email", email);
  if (photoFile) formData.append("photo", photoFile);

  return axiosInstance.put(
    `/passenger-reports/passengers/${passengerId}/reports/${reportId}`,
    formData,
    { headers: { "Content-Type": undefined } }  // clears default JSON header so browser sets multipart correctly
  );
};

export const deleteMyReport = (reportId) =>
  axiosInstance.delete(`/passenger-reports/report-delete-${reportId}`);

export const getReportById = (reportId) =>
  axiosInstance.get(`/passenger-reports/report-${reportId}`);