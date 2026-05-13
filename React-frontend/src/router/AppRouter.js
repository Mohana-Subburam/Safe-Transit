import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { getToken, getUser } from "../utils/tokenHelper";
import { ROLE_DASHBOARD_MAP } from "../utils/Appconstants";
import ProtectedRoute from "./ProtectedRoute";

/* ── Public pages ── */
import LoginPage  from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";

/* ── Admin ── */
const AdminDashboard     = React.lazy(() => import("../components/Admin/AdminDashboard"));
const Drivers            = React.lazy(() => import("../components/Admin/Drivers"));
const Vehicles           = React.lazy(() => import("../components/common/Vehicles"));
const Dispatchers        = React.lazy(() => import("../components/Admin/Dispatchers"));
const FleetManagers      = React.lazy(() => import("../components/Admin/FleetManagers"));
const ComplianceOfficers = React.lazy(() => import("../components/Admin/ComplianceOfficers"));
const OpsManagers        = React.lazy(() => import("../components/Admin/OpsManagers"));
const PassengersList     = React.lazy(() => import("../components/Admin/PassengersList"));
const AuditLogs          = React.lazy(() => import("../components/Admin/AuditLogs"));

/* ── Common ── */
const DriverAssignments  = React.lazy(() => import("../components/common/DriverAssignments"));
const DriverSchedule     = React.lazy(() => import("../components/common/DriverSchedule"));
const InspectionRecords  = React.lazy(() => import("../components/common/InspectionRecords"));
const KPIs               = React.lazy(() => import("../components/common/KPIs"));
const MaintenancePlans   = React.lazy(() => import("../components/common/MaintenancePlans"));
const MaintenanceRecords = React.lazy(() => import("../components/common/MaintenanceRecords"));
const PassengerReports   = React.lazy(() => import("../components/common/PassengerReports"));
const RouteSchedules     = React.lazy(() => import("../components/common/RouteSchedules"));
const Routeslist         = React.lazy(() => import("../components/common/Routeslist"));
<<<<<<< HEAD
=======
const TripLogs = React.lazy(() => import("../components/common/TripLogs"));
>>>>>>> 434461f (Trip Log)

/* ── Passenger ── */
const PassengerRoutes    = React.lazy(() => import("../components/Passenger/PassengerRoutes"));
const PassengerMyRoutes  = React.lazy(() => import("../components/Passenger/PassengerMyReports"));
const PassengerDashboard = React.lazy(() => import("../components/Passenger/PassengerDashboard"));

/* ── Driver ── */
const DriverDashboard    = React.lazy(() => import("../components/Driver/DriverDashboard"));

/* ── Dispatcher ── */
const DispatcherDashboard = React.lazy(() => import("../components/Dispatcher/DispatcherDashboard"));

/* ── Fleet Manager ── */
const FleetDashboard     = React.lazy(() => import("../components/FleetManager/FleetDashboard"));

/* ── Ops Manager ── */
const OpsDashboard        = React.lazy(() => import("../components/OpsManager/OpsDashboard"));

/* ── Compliance ── */
const ComplianceDashboard = React.lazy(() => import("../components/Compliance/ComplianceDashboard"));

/* ── Public route guard ── */
const PublicRoute = ({ children }) => {
  const token = getToken();
  const user  = getUser();
  if (token && user?.role) {
    return <Navigate to={ROLE_DASHBOARD_MAP[user.role] || "/login"} replace />;
  }
  return children;
};

/* ── Root redirect ── */
const RootRedirect = () => {
  const token = getToken();
  const user  = getUser();
  return token
    ? <Navigate to={ROLE_DASHBOARD_MAP[user?.role] || "/login"} replace />
    : <Navigate to="/signup" replace />;
};

/* ── Router ── */
const AppRouter = () => (
  <BrowserRouter>
    <React.Suspense fallback={<div style={{ padding: 40 }}>Loading…</div>}>
      <Routes>

        {/* Root */}
        <Route path="/" element={<RootRedirect />} />

        {/* Public */}
        <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
        <Route path="/login"  element={<PublicRoute><LoginPage  /></PublicRoute>} />

        {/* ── ADMINISTRATOR ── */}
        <Route path="/admin/dashboard"            element={<ProtectedRoute roles={["ADMINISTRATOR"]}><AdminDashboard     /></ProtectedRoute>} />
        <Route path="/admin/drivers"              element={<ProtectedRoute roles={["ADMINISTRATOR"]}><Drivers             /></ProtectedRoute>} />
        <Route path="/admin/vehicles"             element={<ProtectedRoute roles={["ADMINISTRATOR"]}><Vehicles            /></ProtectedRoute>} />
        <Route path="/admin/dispatchers"          element={<ProtectedRoute roles={["ADMINISTRATOR"]}><Dispatchers         /></ProtectedRoute>} />
        <Route path="/admin/fleet-managers"       element={<ProtectedRoute roles={["ADMINISTRATOR"]}><FleetManagers       /></ProtectedRoute>} />
        <Route path="/admin/compliance-officers"  element={<ProtectedRoute roles={["ADMINISTRATOR"]}><ComplianceOfficers  /></ProtectedRoute>} />
        <Route path="/admin/operations-managers"  element={<ProtectedRoute roles={["ADMINISTRATOR"]}><OpsManagers         /></ProtectedRoute>} />
        <Route path="/admin/passengers"           element={<ProtectedRoute roles={["ADMINISTRATOR"]}><PassengersList      /></ProtectedRoute>} />
        <Route path="/admin/passenger-reports"    element={<ProtectedRoute roles={["ADMINISTRATOR"]}><PassengerReports    /></ProtectedRoute>} />
        <Route path="/admin/routes"               element={<ProtectedRoute roles={["ADMINISTRATOR"]}><Routeslist          /></ProtectedRoute>} />
        <Route path="/admin/route-schedules"      element={<ProtectedRoute roles={["ADMINISTRATOR"]}><RouteSchedules      /></ProtectedRoute>} />
        <Route path="/admin/driver-assignments"   element={<ProtectedRoute roles={["ADMINISTRATOR"]}><DriverAssignments   /></ProtectedRoute>} />
        <Route path="/admin/inspection-records"   element={<ProtectedRoute roles={["ADMINISTRATOR"]}><InspectionRecords   /></ProtectedRoute>} />
        <Route path="/admin/kpis"                 element={<ProtectedRoute roles={["ADMINISTRATOR"]}><KPIs                /></ProtectedRoute>} />
        <Route path="/admin/maintenance-plans"    element={<ProtectedRoute roles={["ADMINISTRATOR"]}><MaintenancePlans    /></ProtectedRoute>} />
        <Route path="/admin/maintenance-records"  element={<ProtectedRoute roles={["ADMINISTRATOR"]}><MaintenanceRecords  /></ProtectedRoute>} />
        <Route path="/admin/audit-logs"           element={<ProtectedRoute roles={["ADMINISTRATOR"]}><AuditLogs           /></ProtectedRoute>} />
<<<<<<< HEAD
=======
        <Route path="/admin/trip-logs"            element={<ProtectedRoute roles={["ADMINISTRATOR"]}><TripLogs            /></ProtectedRoute>} />
>>>>>>> 434461f (Trip Log)

        {/* ── DRIVER ── */}
        <Route path="/driver/dashboard"    element={<ProtectedRoute roles={["DRIVER"]}><DriverDashboard    /></ProtectedRoute>} />
        <Route path="/driver/routes"       element={<ProtectedRoute roles={["DRIVER"]}><Routeslist         /></ProtectedRoute>} />
        <Route path="/driver/assignments"  element={<ProtectedRoute roles={["DRIVER"]}><DriverAssignments  /></ProtectedRoute>} />
        <Route path="/driver/schedules"    element={<ProtectedRoute roles={["DRIVER"]}><DriverSchedule     /></ProtectedRoute>} />
<<<<<<< HEAD
=======
        <Route path="/driver/trip-logs"    element={<ProtectedRoute roles={["DRIVER"]}><TripLogs           /></ProtectedRoute>} />
>>>>>>> 434461f (Trip Log)

        {/* ── DISPATCHER ── */}
        <Route path="/dispatcher/dashboard"    element={<ProtectedRoute roles={["DISPATCHER"]}><DispatcherDashboard /></ProtectedRoute>} />
        <Route path="/dispatcher/routes"       element={<ProtectedRoute roles={["DISPATCHER"]}><Routeslist          /></ProtectedRoute>} />
        <Route path="/dispatcher/schedules"    element={<ProtectedRoute roles={["DISPATCHER"]}><RouteSchedules      /></ProtectedRoute>} />
        <Route path="/dispatcher/assignments"  element={<ProtectedRoute roles={["DISPATCHER"]}><DriverAssignments   /></ProtectedRoute>} />
        <Route path="/dispatcher/drivers"      element={<ProtectedRoute roles={["DISPATCHER"]}><Drivers             /></ProtectedRoute>} />
        <Route path="/dispatcher/vehicles"     element={<ProtectedRoute roles={["DISPATCHER"]}><Vehicles            /></ProtectedRoute>} />
<<<<<<< HEAD
=======
        <Route path="/dispatcher/trip-logs"    element={<ProtectedRoute roles={["DISPATCHER"]}><TripLogs            /></ProtectedRoute>} />
>>>>>>> 434461f (Trip Log)

        {/* ── FLEET_MANAGER ── */}
        <Route path="/fleet/dashboard"             element={<ProtectedRoute roles={["FLEET_MANAGER"]}><FleetDashboard    /></ProtectedRoute>} />
        <Route path="/fleet/vehicles"              element={<ProtectedRoute roles={["FLEET_MANAGER"]}><Vehicles          /></ProtectedRoute>} />
        <Route path="/fleet/maintenance-plans"     element={<ProtectedRoute roles={["FLEET_MANAGER"]}><MaintenancePlans  /></ProtectedRoute>} />
        <Route path="/fleet/maintenance-records"   element={<ProtectedRoute roles={["FLEET_MANAGER"]}><MaintenanceRecords /></ProtectedRoute>} />

        {/* ── OPERATIONS_MANAGER ── */}
        <Route path="/ops/dashboard"           element={<ProtectedRoute roles={["OPERATIONS_MANAGER"]}><OpsDashboard      /></ProtectedRoute>} />
        <Route path="/ops/kpis"                element={<ProtectedRoute roles={["OPERATIONS_MANAGER"]}><KPIs               /></ProtectedRoute>} />
        <Route path="/ops/assignments"         element={<ProtectedRoute roles={["OPERATIONS_MANAGER"]}><DriverAssignments  /></ProtectedRoute>} />
        <Route path="/ops/maintenance-plans"   element={<ProtectedRoute roles={["OPERATIONS_MANAGER"]}><MaintenancePlans   /></ProtectedRoute>} />
        <Route path="/ops/maintenance-records" element={<ProtectedRoute roles={["OPERATIONS_MANAGER"]}><MaintenanceRecords /></ProtectedRoute>} />
        <Route path="/ops/drivers"             element={<ProtectedRoute roles={["OPERATIONS_MANAGER"]}><Drivers            /></ProtectedRoute>} />
        <Route path="/ops/vehicles"            element={<ProtectedRoute roles={["OPERATIONS_MANAGER"]}><Vehicles           /></ProtectedRoute>} />
        <Route path="/ops/route-schedules"     element={<ProtectedRoute roles={["OPERATIONS_MANAGER"]}><RouteSchedules     /></ProtectedRoute>} />
        <Route path="/ops/inspections"         element={<ProtectedRoute roles={["OPERATIONS_MANAGER"]}><InspectionRecords  /></ProtectedRoute>} />
<<<<<<< HEAD
        <Route path="/ops/passenger-reports"   element={<ProtectedRoute roles={["OPERATIONS_MANAGER"]}><PassengerReports   /></ProtectedRoute>} />
=======
>>>>>>> 434461f (Trip Log)

        {/* ── COMPLIANCE_OFFICER ── */}
        <Route path="/compliance/dashboard"            element={<ProtectedRoute roles={["COMPLIANCE_OFFICER"]}><ComplianceDashboard  /></ProtectedRoute>} />
        <Route path="/compliance/compliance-officers"  element={<ProtectedRoute roles={["COMPLIANCE_OFFICER"]}><ComplianceOfficers   /></ProtectedRoute>} />
        <Route path="/compliance/inspection-records"   element={<ProtectedRoute roles={["COMPLIANCE_OFFICER"]}><InspectionRecords    /></ProtectedRoute>} />
        <Route path="/compliance/vehicles"             element={<ProtectedRoute roles={["COMPLIANCE_OFFICER"]}><Vehicles             /></ProtectedRoute>} />
        <Route path="/compliance/maintenance-plans"    element={<ProtectedRoute roles={["COMPLIANCE_OFFICER"]}><MaintenancePlans     /></ProtectedRoute>} />
        <Route path="/compliance/maintenance-records"  element={<ProtectedRoute roles={["COMPLIANCE_OFFICER"]}><MaintenanceRecords   /></ProtectedRoute>} />

        {/* ── PASSENGER ── */}
        <Route path="/passenger/dashboard"      element={<ProtectedRoute roles={["PASSENGER"]}><PassengerDashboard /></ProtectedRoute>} />
        <Route path="/passenger/routes"         element={<ProtectedRoute roles={["PASSENGER"]}><PassengerRoutes    /></ProtectedRoute>} />
        <Route path="/passenger/route-schedules" element={<ProtectedRoute roles={["PASSENGER"]}><PassengerRoutes   /></ProtectedRoute>} />
        <Route path="/passenger/reports"        element={<ProtectedRoute roles={["PASSENGER"]}><PassengerMyRoutes  /></ProtectedRoute>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </React.Suspense>
  </BrowserRouter>
);

export default AppRouter;