import axiosInstance from "../api/axiosConfig";

/* ───────── ROUTES (read-only for DRIVER) ───────── */
export const getAllRoutes       = () => axiosInstance.get("/route/getAllRoutes");
export const getRouteById      = (id) => axiosInstance.get(`/route/route-getById-${id}`);

/* ───────── ROUTE SCHEDULES (read-only for DRIVER) ───────── */
export const getAllSchedules      = () => axiosInstance.get("/route-schedules/schedule-getAll");
export const getScheduleById     = (id) => axiosInstance.get(`/route-schedules/schedule-get-${id}`);
export const getScheduleByRoute  = (routeId) => axiosInstance.get(`/route-schedules/schedule-route-${routeId}`);

/* ───────── DRIVERS (read for self-lookup) ───────── */
export const getAllDrivers        = () => axiosInstance.get("/drivers/driver-getAll");

/* ───────── DRIVER ASSIGNMENTS (read-only for DRIVER) ───────── */
export const getAssignmentsByDriverId = (driverId) =>
    axiosInstance.get(`/driver-assignments/driver-${driverId}`);