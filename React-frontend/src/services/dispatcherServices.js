import axiosInstance from "../api/axiosConfig";
 
/* ───────── ROUTES (create + read + update for DISPATCHER, no delete) ───────── */
export const getAllRoutes         = () => axiosInstance.get("/route/getAllRoutes");
export const getRouteById        = (id) => axiosInstance.get(`/route/route-getById-${id}`);
export const createRoute         = (data) => axiosInstance.post("/route/route-create", data);
export const updateRoute         = (id, data) => axiosInstance.put(`/route/route-update-${id}`, data);
 
/* ───────── ROUTE SCHEDULES (full CRUD for DISPATCHER) ───────── */
export const getAllRouteSchedules = () => axiosInstance.get("/route-schedules/schedule-getAll");
export const getRouteScheduleById= (id) => axiosInstance.get(`/route-schedules/schedule-get-${id}`);
export const createRouteSchedule = (data) => axiosInstance.post("/route-schedules/schedule-create", data);
export const updateRouteSchedule = (id, data) => axiosInstance.put(`/route-schedules/schedule-update-${id}`, data);
export const deleteRouteSchedule = (id) => axiosInstance.delete(`/route-schedules/schedule-delete-${id}`);
 
/* ───────── DRIVER ASSIGNMENTS (full CRUD for DISPATCHER) ───────── */
export const getAllAssignments    = () => axiosInstance.get("/driver-assignments/driverAssignments-getAll");
export const getAssignmentById   = (id) => axiosInstance.get(`/driver-assignments/getById/${id}`);
export const createAssignment    = (data) => axiosInstance.post("/driver-assignments/assignment-create", data);
export const updateAssignment    = (id, data) => axiosInstance.put(`/driver-assignments/update/assignmentId-${id}`, data);
export const deleteAssignment    = (id) => axiosInstance.delete(`/driver-assignments/delete/assignmentId-${id}`);
 
/* ───────── DRIVERS (read-only for DISPATCHER) ───────── */
export const getAllDrivers        = () => axiosInstance.get("/drivers/driver-getAll");
export const getDriverById       = (id) => axiosInstance.get(`/drivers/driverId-${id}`);
 
/* ───────── VEHICLES (read-only for DISPATCHER) ───────── */
export const getAllVehicles       = () => axiosInstance.get("/vehicles/vehicle-getAll");
export const getVehicleById      = (id) => axiosInstance.get(`/vehicles/vehicle-get-${id}`);
 
/* ───────── DISPATCHERS (read self for DISPATCHER) ───────── */
<<<<<<< HEAD
export const getDispatcherById   = (id) => axiosInstance.get(`/dispatchers/dispatcher/dispatcherId-${id}`);
=======
export const getDispatcherById   = (id) => axiosInstance.get(`/dispatchers/dispatcher/dispatcherId-${id}`);
/* ───────── TRIP LOGS (read-only for DISPATCHER) ───────── */
export const getAllTripLogs       = () => axiosInstance.get("/trip-logs/tripLog-getAll");
export const getTripLogById      = (id) => axiosInstance.get(`/trip-logs/tripLogId-${id}`);
export const getTripLogsByDriver = (id) => axiosInstance.get(`/trip-logs/driver-${id}`);
export const getTripLogsByStatus = (status) => axiosInstance.get(`/trip-logs/status-${status}`);
>>>>>>> 434461f (Trip Log)
