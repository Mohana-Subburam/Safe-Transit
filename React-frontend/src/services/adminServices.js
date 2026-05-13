import axiosInstance from "../api/axiosConfig";

/* ───────── DRIVERS ───────── */
export const getAllDrivers   = () => axiosInstance.get("/drivers/driver-getAll");
export const createDriver    = (data) => axiosInstance.post("/drivers/driver-create", data);
export const updateDriver    = (id, data) => axiosInstance.put(`/drivers/update/driverId${id}`, data); // fixed: was missing hyphen
export const deleteDriver    = (id) => axiosInstance.delete(`/drivers/delete-DriverId-${id}`);
export const getDriverById   = (id) => axiosInstance.get(`/drivers/driverId-${id}`);

/* ───────── VEHICLES ───────── */
export const getAllVehicles  = () => axiosInstance.get("/vehicles/vehicle-getAll");
export const createVehicle   = (data) => axiosInstance.post("/vehicles/vehicle-create", data);
export const updateVehicle   = (id, data) => axiosInstance.put(`/vehicles/vehicle-update-${id}`, data);
export const deleteVehicle   = (id) => axiosInstance.delete(`/vehicles/vehicle-delete-${id}`);
export const getVehicleById  = (id) => axiosInstance.get(`/vehicles/vehicle-get-${id}`);

/* ───────── DISPATCHERS ───────── */
export const getAllDispatchers = () => axiosInstance.get("/dispatchers/dispatcher-getAll");
export const createDispatcher  = (data) => axiosInstance.post("/dispatchers/dispatcher-create", data);
export const updateDispatcher  = (id, data) => axiosInstance.put(`/dispatchers/update/dispatcherId-${id}`, data);
export const deleteDispatcher  = (id) => axiosInstance.delete(`/dispatchers/delete/dispatcherId-${id}`);
export const getDispatcherById = (id) => axiosInstance.get(`/dispatchers/dispatcher/dispatcherId-${id}`);

/* ───────── FLEET MANAGERS ───────── */
export const getAllFleetManagers = () => axiosInstance.get("/fleetManagers/fleet-getAll");
export const createFleetManager  = (data) => axiosInstance.post("/fleetManagers/fleet-create", data);
export const updateFleetManager  = (id, data) => axiosInstance.put(`/fleetManagers/update-fleetId-${id}`, data);
export const deleteFleetManager  = (id) => axiosInstance.delete(`/fleetManagers/delete-fleetID-${id}`);
export const getFleetManagerById = (id) => axiosInstance.get(`/fleetManagers/fleetId-${id}`);

/* ───────── COMPLIANCE OFFICERS ───────── */
export const getAllComplianceOfficers = () => axiosInstance.get("/compliance-officers/compliance-getAll");
export const createComplianceOfficer  = (data) => axiosInstance.post("/compliance-officers/compliance-create", data);
export const updateComplianceOfficer  = (id, data) => axiosInstance.put(`/compliance-officers/update/complianceId-${id}`, data);
export const deleteComplianceOfficer  = (id) => axiosInstance.delete(`/compliance-officers/delete/complianceId-${id}`);
export const getComplianceOfficerById = (id) => axiosInstance.get(`/compliance-officers/complianceId-${id}`);

/* ───────── OPERATIONS MANAGERS ───────── */
export const getAllOpsManagers = () => axiosInstance.get("/operations-managers/operation-getAll");
export const createOpsManager  = (data) => axiosInstance.post("/operations-managers/operation-create", data);
export const updateOpsManager  = (id, data) => axiosInstance.put(`/operations-managers/operation-update-${id}`, data);
export const deleteOpsManager  = (id) => axiosInstance.delete(`/operations-managers/operation-delete-${id}`);
export const getOpsManagerById = (id) => axiosInstance.get(`/operations-managers/operationId-${id}`);

/* ───────── PASSENGERS ───────── */
export const getAllPassengers  = () => axiosInstance.get("/passengers/passenger-getAll");
export const createPassenger   = (data) => axiosInstance.post("/passengers/passenger-create", data);
export const updatePassenger   = (id, data) => axiosInstance.put(`/passengers/passenger-update-${id}`, data);
export const deletePassenger   = (id) => axiosInstance.delete(`/passengers/passenger-delete-${id}`);
export const getPassengerById  = (id) => axiosInstance.get(`/passengers/passenger-get-${id}`);

/* ───────── PASSENGER REPORTS ───────── */
// POST   /passenger-reports/report-{passengerId}
// PUT    /passenger-reports/passengers/{passengerId}/reports/{reportId}
// GET    /passenger-reports/passengerReport-getAll
// GET    /passenger-reports/report-{reportId}
// GET    /passenger-reports/report-passengers-{passengerId}
// DELETE /passenger-reports/report-delete-{reportId}
export const getAllPassengerReports       = () =>
    axiosInstance.get("/passenger-reports/passengerReport-getAll");
export const createPassengerReport        = (passengerId, data) =>
    axiosInstance.post(`/passenger-reports/report-${passengerId}`, data);
export const updatePassengerReport        = (passengerId, reportId, data) =>
<<<<<<< HEAD
    axiosInstance.put(`/passenger-reports/report-${reportId}/status`, data);
=======
    axiosInstance.put(`/passenger-reports/passengers/${passengerId}/reports/${reportId}`, data);
>>>>>>> 434461f (Trip Log)
export const deletePassengerReport        = (reportId) =>
    axiosInstance.delete(`/passenger-reports/report-delete-${reportId}`);
export const getPassengerReportById       = (reportId) =>
    axiosInstance.get(`/passenger-reports/report-${reportId}`);
export const getPassengerReportsByPassId  = (passengerId) =>
    axiosInstance.get(`/passenger-reports/report-passengers-${passengerId}`);

/* ───────── ROUTES ───────── */
export const getAllRoutes  = () => axiosInstance.get("/route/getAllRoutes");
export const createRoute   = (data) => axiosInstance.post("/route/route-create", data);
export const updateRoute   = (id, data) => axiosInstance.put(`/route/route-update-${id}`, data);
export const deleteRoute   = (id) => axiosInstance.delete(`/route/route-delete-${id}`);

/* ───────── ROUTE SCHEDULES ───────── */
export const getAllRouteSchedules = () => axiosInstance.get("/route-schedules/schedule-getAll");
export const createRouteSchedule = (data) => axiosInstance.post("/route-schedules/schedule-create", data);
export const updateRouteSchedule = (id, data) => axiosInstance.put(`/route-schedules/schedule-update-${id}`, data);
export const deleteRouteSchedule = (id) => axiosInstance.delete(`/route-schedules/schedule-delete-${id}`);

/* ───────── DRIVER ASSIGNMENTS ───────── */
export const getAllAssignments = () => axiosInstance.get("/driver-assignments/driverAssignments-getAll");
export const createAssignment  = (data) => axiosInstance.post("/driver-assignments/assignment-create", data);
export const updateAssignment  = (id, data) => axiosInstance.put(`/driver-assignments/update/assignmentId-${id}`, data);
export const deleteAssignment  = (id) => axiosInstance.delete(`/driver-assignments/delete/assignmentId-${id}`);
export const getAssignmentById = (id) => axiosInstance.get(`/driver-assignments/getById/${id}`);

/* ───────── INSPECTION RECORDS ───────── */
export const getAllInspections = () => axiosInstance.get("/inspection-records/inspection-getAll");
export const createInspection  = (vehicleId, data) =>
    axiosInstance.post(`/inspection-records/inspection-create-${vehicleId}`, data);
export const updateInspection  = (id, data) =>
    axiosInstance.put(`/inspection-records/inspection-update-${id}`, data);
export const deleteInspection  = (id) =>
    axiosInstance.delete(`/inspection-records/inspection-delete-${id}`);

/* ───────── KPI ───────── */
export const getAllKPIs = () => axiosInstance.get("/kpis/kpi-getAll");
export const createKPI  = (data) => axiosInstance.post("/kpis/kpi-create", data);
export const updateKPI  = (id, data) => axiosInstance.put(`/kpis/kpi-update-${id}`, data);
export const deleteKPI  = (id) => axiosInstance.delete(`/kpis/kpi-delete-${id}`);

/* ───────── MAINTENANCE PLAN ───────── */
export const getAllMaintenancePlans = () => axiosInstance.get("/maintenance-plans/plan-getAll");
export const createMaintenancePlan  = (data) => axiosInstance.post("/maintenance-plans/plan-create", data);
export const updateMaintenancePlan  = (id, data) =>
    axiosInstance.put(`/maintenance-plans/plan-update-${id}`, data);
export const deleteMaintenancePlan  = (id) =>
    axiosInstance.delete(`/maintenance-plans/plan-delete-${id}`);
export const getOverduePlans = () =>
    axiosInstance.get("/maintenance-plans/plan-overdue");

/* ───────── MAINTENANCE RECORD ───────── */
export const getAllMaintenanceRecords = () =>
    axiosInstance.get("/maintenance-Records/record-getAll");
export const createMaintenanceRecord  = (data) =>
    axiosInstance.post("/maintenance-Records/record-create", data);
export const updateMaintenanceRecord  = (id, data) =>
    axiosInstance.put(`/maintenance-Records/record-update-${id}`, data);
export const deleteMaintenanceRecord  = (id) =>
    axiosInstance.delete(`/maintenance-Records/record-delete/${id}`);
/* ───────── AUDIT LOGS ───────── */
export const getAuditLogs = (page = 0, size = 50) =>
<<<<<<< HEAD
    axiosInstance.get(`/audit-logs?page=${page}&size=${size}`);
=======
    axiosInstance.get(`/audit-logs?page=${page}&size=${size}`);
/* ───────── TRIP LOGS ───────── */
export const getAllTripLogs        = () => axiosInstance.get("/trip-logs/tripLog-getAll");
export const getTripLogById        = (id) => axiosInstance.get(`/trip-logs/tripLogId-${id}`);
export const getTripLogsByDriver   = (id) => axiosInstance.get(`/trip-logs/driver-${id}`);
export const getTripLogsByVehicle  = (id) => axiosInstance.get(`/trip-logs/vehicle-${id}`);
export const getTripLogsByStatus   = (status) => axiosInstance.get(`/trip-logs/status-${status}`);
export const createTripLog         = (data) => axiosInstance.post("/trip-logs/tripLog-create", data);
export const updateTripLog         = (id, data) => axiosInstance.put(`/trip-logs/tripLog-update-${id}`, data);
export const deleteTripLog         = (id) => axiosInstance.delete(`/trip-logs/tripLog-delete-${id}`);
>>>>>>> 434461f (Trip Log)
