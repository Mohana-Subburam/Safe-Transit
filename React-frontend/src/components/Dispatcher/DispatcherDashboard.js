import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getAllRoutes,
  getAllRouteSchedules,
  getAllAssignments,
  getAllDrivers,
  getAllVehicles,
} from "../../services/dispatcherServices";
import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/dashboard.css";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";
 
const COLORS = ["#134e4a","#2dd4bf","#f0a500","#f87171","#7c3aed","#0891b2","#16a34a"];
 
// ── Stat Card ─────────────────────────────────────────
const StatCard = ({ icon, label, value, color, sub, onClick }) => (
<div
    className="stat-card"
    onClick={onClick}
    style={{ borderLeft: `4px solid ${color}`, cursor: onClick ? "pointer" : "default" }}
>
<div className="stat-card-header">
<div className="stat-card-label">{label}</div>
<div className="stat-card-icon">{icon}</div>
</div>
<div className="stat-card-value" style={{ color }}>{value ?? "—"}</div>
    {sub && <div className="stat-card-sub">{sub}</div>}
</div>
);
 
// ── Chart Card ────────────────────────────────────────
const ChartCard = ({ title, children }) => (
<div className="chart-card">
<div className="chart-title">{title}</div>
    {children}
</div>
);
 
// ── Safe data extractor ───────────────────────────────
const extract = (res) =>
  res.status === "fulfilled"
    ? (res.value?.data?.data ?? res.value?.data ?? [])
    : [];
 
// ── Main Component ────────────────────────────────────
const DispatcherDashboard = () => {
  const navigate       = useNavigate();
  const { user }       = useAuth();
  const hasFetched     = useRef(false);
 
  const [collapsed,      setCollapsed]      = useState(false);
  const [loading,        setLoading]        = useState(true);
  const [stats,          setStats]          = useState({});
  const [assignChart,    setAssignChart]    = useState([]);
  const [scheduleChart,  setScheduleChart]  = useState([]);
 
  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;
 
    (async () => {
      try {
        const [routesRes, schedulesRes, assignsRes, driversRes, vehiclesRes] =
          await Promise.allSettled([
            getAllRoutes(),
            getAllRouteSchedules(),
            getAllAssignments(),
            getAllDrivers(),
            getAllVehicles(),
          ]);
 
        // Routes — active only
        const allRoutes = extract(routesRes);
        const activeRoutes = Array.isArray(allRoutes)
          ? allRoutes.filter(r => r.routeStatus === "ACTIVE")
          : [];
 
        const schedules = extract(schedulesRes);
        const assigns   = extract(assignsRes);
        const drivers   = extract(driversRes);
        const vehicles  = extract(vehiclesRes);
 
        setStats({
          routes:    activeRoutes.length,
          schedules: schedules.length,
          assigns:   assigns.length,
          drivers:   drivers.length,
          vehicles:  vehicles.length,
        });
 
        // Assignment status chart
        const aMap = {};
        assigns.forEach(a => { aMap[a.status] = (aMap[a.status] || 0) + 1; });
        setAssignChart(Object.entries(aMap).map(([name, value]) => ({ name, value })));
 
        // Schedule status chart
        const sMap = {};
        schedules.forEach(s => { sMap[s.status] = (sMap[s.status] || 0) + 1; });
        setScheduleChart(Object.entries(sMap).map(([name, value]) => ({ name, value })));
 
      } catch (err) {
        console.error("Dispatcher dashboard error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);
 
  return (
<div className="app-shell">
<Sidebar
        active="/dispatcher/dashboard"
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        role={user?.role}
      />
 
      <div className="app-main">
<Navbar title="Dispatcher Dashboard" />
 
        <div className="app-content">
 
          {/* ── Stat Cards ── */}
          {loading ? (
<div className="skeleton-grid">
              {[...Array(5)].map((_, i) => <div key={i} className="skeleton-card" />)}
</div>
          ) : (
<div className="stat-grid">
<StatCard
                icon="🗺️" label="Active Routes"
                value={stats.routes} color="#134e4a"
                onClick={() => navigate("/dispatcher/routes")}
              />
<StatCard
                icon="🕐" label="Route Schedules"
                value={stats.schedules} color="#0891b2"
                onClick={() => navigate("/dispatcher/schedules")}
              />
<StatCard
                icon="📌" label="Driver Assignments"
                value={stats.assigns} color="#6d28d9"
                onClick={() => navigate("/dispatcher/assignments")}
              />
<StatCard
                icon="🚌" label="Total Drivers"
                value={stats.drivers} color="#16a34a"
                sub="View only"
              />
<StatCard
                icon="🚗" label="Total Vehicles"
                value={stats.vehicles} color="#f0a500"
                sub="View only"
              />
</div>
          )}
 
          {/* ── Charts ── */}
          {!loading && (
<div className="charts-grid">
<ChartCard title="Driver Assignments by Status">
                {assignChart.length === 0
                  ? <div className="chart-empty">No assignment data</div>
                  : (
<ResponsiveContainer width="100%" height={220}>
<BarChart data={assignChart} barSize={32}>
<CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
<XAxis dataKey="name" tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} />
<YAxis tick={{ fontSize: 11, fill: "#6b7280" }} axisLine={false} tickLine={false} allowDecimals={false} />
<Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "0.5px solid #e0e8e8" }} />
<Bar dataKey="value" name="Count" radius={[6, 6, 0, 0]}>
                          {assignChart.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
</Bar>
</BarChart>
</ResponsiveContainer>
                  )}
</ChartCard>
 
              <ChartCard title="Route Schedules by Status">
                {scheduleChart.length === 0
                  ? <div className="chart-empty">No schedule data</div>
                  : (
<ResponsiveContainer width="100%" height={220}>
<PieChart>
<Pie
                          data={scheduleChart} dataKey="value" nameKey="name"
                          cx="50%" cy="50%" outerRadius={80}
                          label={({ name, value }) => `${name}: ${value}`}
                          labelLine={false}
>
                          {scheduleChart.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
</Pie>
<Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "0.5px solid #e0e8e8" }} />
</PieChart>
</ResponsiveContainer>
                  )}
</ChartCard>
</div>
          )}
 
        </div>
</div>
</div>
  );
};
 
export default DispatcherDashboard;