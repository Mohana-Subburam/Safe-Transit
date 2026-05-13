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
<<<<<<< HEAD
    axiosInstance.get(`/driver-assignments/driver-${driverId}`);
=======
    axiosInstance.get(`/driver-assignments/driver-${driverId}`);
/* ───────── TRIP LOGS (full CRUD for DRIVER) ───────── */
export const getAllTripLogs       = () => axiosInstance.get("/trip-logs/tripLog-getAll");
export const getTripLogById      = (id) => axiosInstance.get(`/trip-logs/tripLogId-${id}`);
export const getTripLogsByDriver = (id) => axiosInstance.get(`/trip-logs/driver-${id}`);
export const getTripLogsByStatus = (status) => axiosInstance.get(`/trip-logs/status-${status}`);
export const createTripLog       = (data) => axiosInstance.post("/trip-logs/tripLog-create", data);
export const updateTripLog       = (id, data) => axiosInstance.put(`/trip-logs/tripLog-update-${id}`, data);
export const deleteTripLog       = (id) => axiosInstance.delete(`/trip-logs/tripLog-delete-${id}`);
>>>>>>> 434461f (Trip Log)
