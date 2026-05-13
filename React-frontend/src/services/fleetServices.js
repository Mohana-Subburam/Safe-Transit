// src/services/fleetServices.js
import axiosInstance from "../api/axiosConfig";

/* ── Vehicles ─────────────────────────────────────── */
export const getAllVehicles          = () => axiosInstance.get("/vehicles/vehicle-getAll");
export const updateVehicle           = (id, data) => axiosInstance.put(`/vehicles/vehicle-update-${id}`, data);

/* ── Maintenance Plans ────────────────────────────── */
export const getAllMaintenancePlans  = () => axiosInstance.get("/maintenance-plans/plan-getAll");
export const createMaintenancePlan  = (data) => axiosInstance.post("/maintenance-plans/plan-create", data);
export const updateMaintenancePlan  = (id, data) => axiosInstance.put(`/maintenance-plans/plan-update-${id}`, data);
export const deleteMaintenancePlan  = (id) => axiosInstance.delete(`/maintenance-plans/plan-delete-${id}`);
export const getOverduePlans        = () => axiosInstance.get("/maintenance-plans/plan-overdue");

/* ── Maintenance Records ──────────────────────────── */
export const getAllMaintenanceRecords = () => axiosInstance.get("/maintenance-Records/record-getAll");
export const createMaintenanceRecord = (data) => axiosInstance.post("/maintenance-Records/record-create", data);
export const updateMaintenanceRecord = (id, data) => axiosInstance.put(`/maintenance-Records/record-update-${id}`, data);
export const deleteMaintenanceRecord = (id) => axiosInstance.delete(`/maintenance-Records/record-delete/${id}`);