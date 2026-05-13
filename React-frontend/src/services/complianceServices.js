import axiosInstance from "../api/axiosConfig";

/* ───────── VEHICLES ───────── */
export const getComplianceVehicles = () =>
  axiosInstance.get("/vehicles/vehicle-getAll");

/* ───────── INSPECTION RECORDS ───────── */
// Get only this officer's inspection records
export const getComplianceInspections = (officerId) =>
  axiosInstance.get(`/inspection-records/inspector/${officerId}`);

export const createComplianceInspection = (vehicleId, data) =>
  axiosInstance.post(`/inspection-records/inspection-create-${vehicleId}`, data);

export const updateComplianceInspection = (id, data) =>
  axiosInstance.put(`/inspection-records/inspection-update-${id}`, data);

export const deleteComplianceInspection = (id) =>
  axiosInstance.delete(`/inspection-records/inspection-delete-${id}`);

/* ───────── MAINTENANCE PLANS ───────── */
export const getComplianceMaintenancePlans = () =>
  axiosInstance.get("/maintenance-plans/plan-getAll");

/* ───────── MAINTENANCE RECORDS ───────── */
export const getComplianceMaintenanceRecords = () =>
  axiosInstance.get("/maintenance-Records/record-getAll");

/* ───────── PASSENGER REPORTS ───────── */
export const getCompliancePassengerReports = () =>
  axiosInstance.get("/passenger-reports/passengerReport-getAll");

/* ───────── COMPLIANCE OFFICERS ───────── */
// Get current logged-in officer's profile by ID
export const getComplianceOfficerById = (officerId) =>
  axiosInstance.get(`/compliance-officers/complianceId-${officerId}`);

// Get all officers (admin use / fallback for resolving own officerId)
export const getComplianceOfficers = () =>
  axiosInstance.get("/compliance-officers/compliance-getAll");