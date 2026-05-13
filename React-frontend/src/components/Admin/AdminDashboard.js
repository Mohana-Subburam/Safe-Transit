import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";

import {
  getAllDrivers, getAllVehicles, getAllDispatchers,
  getAllFleetManagers, getAllRoutes, getAllAssignments,
  getAllMaintenancePlans, getAllInspections, getOverduePlans,
  getAllPassengers,
} from "../../services/adminServices";

import Sidebar from "../common/Sidebar";
import Navbar from "../common/Navbar";

import "../../assets/styles/layout.css";
import "../../assets/styles/dashboard.css";

const COLORS = ["#134e4a","#2dd4bf","#f0a500","#f87171","#7c3aed","#0891b2","#16a34a"];

// Standard APIResponse wrapper: res.value.data.data
const get = (res) =>
  res.status === "fulfilled" ? (res.value?.data?.data ?? []) : [];

// Routes returns raw List<Route> — no APIResponse wrapper: res.value.data = [...]
const getRoutes = (res) =>
  res.status === "fulfilled" ? (res.value?.data ?? []) : [];

const StatCard = ({ icon, label, value, color, sub, subClass, onClick }) => (
  <div className="stat-card" onClick={onClick}
    style={{ borderLeft: `4px solid ${color}` }}>
    <div className="stat-card-header">
      <div className="stat-card-label">{label}</div>
      <div className="stat-card-icon">{icon}</div>
    </div>
    <div className="stat-card-value" style={{ color }}>{value ?? "—"}</div>
    {sub && <div className={`stat-card-sub ${subClass || ""}`}>{sub}</div>}
  </div>
);

const ChartCard = ({ title, children }) => (
  <div className="chart-card">
    <div className="chart-title">{title}</div>
    {children}
  </div>
);

const AdminDashboard = () => {
  const navigate         = useNavigate();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [loading,   setLoading]   = useState(true);
  const [stats,     setStats]     = useState({});
  const [vehicleStatus, setVehicleStatus] = useState([]);
  const [assignStatus,  setAssignStatus]  = useState([]);
  const [maintStatus,   setMaintStatus]   = useState([]);
  const [inspStatus,    setInspStatus]    = useState([]);
  const [overdue,       setOverdue]       = useState(0);

  const handleLogout = () => { logout(); window.location.href = "/login"; };

  useEffect(() => {
    (async () => {
      try {
        const [
          driversRes, vehiclesRes, dispatchersRes,
          fleetRes, routesRes, assignRes,
          maintRes, inspRes, overdueRes, passRes,
        ] = await Promise.allSettled([
          getAllDrivers(), getAllVehicles(), getAllDispatchers(),
          getAllFleetManagers(), getAllRoutes(), getAllAssignments(),
          getAllMaintenancePlans(), getAllInspections(), getOverduePlans(),
          getAllPassengers(),
        ]);

        const drivers     = get(driversRes);
        const vehicles    = get(vehiclesRes);
        const dispatchers = get(dispatchersRes);
        const fleet       = get(fleetRes);
        // ✅ Routes returns raw List<Route> — use getRoutes() not get()
        const routes      = getRoutes(routesRes);
        const assigns     = get(assignRes);
        const maints      = get(maintRes);
        const insps       = get(inspRes);
        const od          = get(overdueRes);
        const passengers  = get(passRes);

        setStats({
          drivers:      drivers.length,
          vehicles:     vehicles.length,
          dispatchers:  dispatchers.length,
          fleet:        fleet.length,
          // ✅ Route entity uses routeStatus field (not status)
          routes:       routes.filter(r => r.routeStatus === "ACTIVE").length,
          assignments:  assigns.length,
          passengers:   passengers.length,
          inspections:  insps.length,
          maintPlans:   maints.length,
        });
        setOverdue(od.length);

        const vMap = {}; vehicles.forEach(v => { vMap[v.status] = (vMap[v.status] || 0) + 1; });
        setVehicleStatus(Object.entries(vMap).map(([name, value]) => ({ name, value })));

        const aMap = {}; assigns.forEach(a => { aMap[a.status] = (aMap[a.status] || 0) + 1; });
        setAssignStatus(Object.entries(aMap).map(([name, value]) => ({ name, value })));

        const mMap = {}; maints.forEach(m => { mMap[m.status] = (mMap[m.status] || 0) + 1; });
        setMaintStatus(Object.entries(mMap).map(([name, value]) => ({ name, value })));

        const iMap = {}; insps.forEach(i => { iMap[i.status] = (iMap[i.status] || 0) + 1; });
        setInspStatus(Object.entries(iMap).map(([name, value]) => ({ name, value })));

      } catch (err) {
        console.error("Dashboard error", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="app-shell">
      <Sidebar active="/admin/dashboard" collapsed={collapsed}
        setCollapsed={setCollapsed} role={user?.role} />

      <div className="app-main">
        <Navbar title="Admin Dashboard" subtitle={`Welcome back, ${user?.name || "Admin"}`}
          user={user} onLogout={handleLogout} />

        <div className="app-content">

          {overdue > 0 && (
            <div className="overdue-alert">
              <span className="overdue-alert-icon">⚠️</span>
              <span>
                {overdue} maintenance plan{overdue > 1 ? "s are" : " is"} overdue —
                <span className="overdue-alert-link"
                  onClick={() => navigate("/admin/maintenance-plans")}>
                  Review now
                </span>
              </span>
            </div>
          )}

          {loading ? (
            <div className="skeleton-grid">
              {[...Array(9)].map((_, i) => <div key={i} className="skeleton-card" />)}
            </div>
          ) : (
            <div className="stat-grid">
              <StatCard icon="🚌" label="Total Drivers"     value={stats.drivers}     color="#134e4a" onClick={() => navigate("/admin/drivers")} />
              <StatCard icon="🚗" label="Total Vehicles"    value={stats.vehicles}    color="#0891b2" onClick={() => navigate("/admin/vehicles")} />
              <StatCard icon="🧍" label="Passengers"        value={stats.passengers}  color="#7c3aed" onClick={() => navigate("/admin/passengers")} />
              <StatCard icon="📡" label="Dispatchers"       value={stats.dispatchers} color="#f0a500" onClick={() => navigate("/admin/dispatchers")} />
              <StatCard icon="🔧" label="Fleet Managers"    value={stats.fleet}       color="#16a34a" onClick={() => navigate("/admin/fleet-managers")} />
              <StatCard icon="🗺️" label="Active Routes"     value={stats.routes}      color="#dc2626" onClick={() => navigate("/admin/routes")} />
              <StatCard icon="📌" label="Assignments"       value={stats.assignments} color="#6d28d9" onClick={() => navigate("/admin/driver-assignments")} />
              <StatCard icon="🔍" label="Inspections"       value={stats.inspections} color="#0f766e" onClick={() => navigate("/admin/inspection-records")} />
              <StatCard icon="🛠️" label="Maintenance Plans" value={stats.maintPlans}  color="#f0a500"
                sub={overdue > 0 ? `${overdue} overdue` : "All up to date"}
                subClass={overdue > 0 ? "overdue" : "ok"}
                onClick={() => navigate("/admin/maintenance-plans")} />
            </div>
          )}

          {!loading && (
            <>
              <div className="charts-grid">
                <ChartCard title="Vehicle Status Distribution">
                  {vehicleStatus.length === 0 ? <div className="chart-empty">No vehicle data</div> : (
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie data={vehicleStatus} dataKey="value" nameKey="name"
                          cx="50%" cy="50%" outerRadius={80}
                          label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                          {vehicleStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "0.5px solid #e0e8e8" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </ChartCard>

                <ChartCard title="Driver Assignments by Status">
                  {assignStatus.length === 0 ? <div className="chart-empty">No assignment data</div> : (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={assignStatus} barSize={32}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} allowDecimals={false} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "0.5px solid #e0e8e8" }} />
                        <Bar dataKey="value" name="Count" radius={[6,6,0,0]}>
                          {assignStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </ChartCard>
              </div>

              <div className="charts-grid">
                <ChartCard title="Maintenance Plans by Status">
                  {maintStatus.length === 0 ? <div className="chart-empty">No maintenance data</div> : (
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={maintStatus} barSize={32}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} allowDecimals={false} />
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "0.5px solid #e0e8e8" }} />
                        <Bar dataKey="value" name="Count" fill="#f0a500" radius={[6,6,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </ChartCard>

                <ChartCard title="Inspection Records by Status">
                  {inspStatus.length === 0 ? <div className="chart-empty">No inspection data</div> : (
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie data={inspStatus} dataKey="value" nameKey="name"
                          cx="50%" cy="50%" outerRadius={80}
                          label={({ name, value }) => `${name}: ${value}`} labelLine={false}>
                          {inspStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "0.5px solid #e0e8e8" }} />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </ChartCard>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;