// src/services/opsServices.js
import axiosInstance from "../api/axiosConfig";

/* ── KPIs ─────────────────────────────────────────── */
export const getAllKPIs  = () => axiosInstance.get("/kpis/kpi-getAll");
export const createKPI  = (data) => axiosInstance.post("/kpis/kpi-create", data);
export const updateKPI  = (id, data) => axiosInstance.put(`/kpis/kpi-update-${id}`, data);
export const deleteKPI  = (id) => axiosInstance.delete(`/kpis/kpi-delete-${id}`);

/* ── Drivers (read) ──────────────────────────────── */
export const getAllDrivers  = () => axiosInstance.get("/drivers/driver-getAll");

/* ── Vehicles (read) ─────────────────────────────── */
export const getAllVehicles = () => axiosInstance.get("/vehicles/vehicle-getAll");

/* ── Routes (read) ───────────────────────────────── */
export const getAllRoutes   = () => axiosInstance.get("/route/getAllRoutes");