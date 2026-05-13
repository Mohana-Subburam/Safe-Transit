// src/components/Ops/OpsDashboard.js
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getAllKPIs,
  getAllDrivers,
  getAllVehicles,
  getAllRoutes,
} from "../../services/opsServices";
import Sidebar, { OPS_NAV } from "../common/Sidebar";
import Navbar from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/dashboard.css";
import "../../assets/styles/passengerDashboard.css";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#134e4a", "#2dd4bf", "#f0a500", "#f87171", "#7c3aed", "#0891b2"];

// ── Stat Card ─────────────────────────────────────────
const StatCard = ({ icon, label, value, color, sub, subClass, onClick }) => (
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
    {sub && <div className={`stat-card-sub ${subClass || ""}`}>{sub}</div>}
  </div>
);

// ── Chart Card ────────────────────────────────────────
const ChartCard = ({ title, children }) => (
  <div className="chart-card">
    <div className="chart-title">{title}</div>
    {children}
  </div>
);

const extract = (res) =>
  res.status === "fulfilled"
    ? (res.value?.data?.data ?? res.value?.data ?? [])
    : [];

// ── Main Component ────────────────────────────────────
const OpsDashboard = () => {
  const navigate   = useNavigate();
  const { user }   = useAuth();
  const hasFetched = useRef(false);

  const [collapsed,     setCollapsed]     = useState(false);
  const [loading,       setLoading]       = useState(true);
  const [stats,         setStats]         = useState({});
  const [vehicleChart,  setVehicleChart]  = useState([]);
  const [driverChart,   setDriverChart]   = useState([]);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    (async () => {
      try {
        const [kpisRes, driversRes, vehiclesRes, routesRes] =
          await Promise.allSettled([
            getAllKPIs(),
            getAllDrivers(),
            getAllVehicles(),
            getAllRoutes(),
          ]);

        const kpis     = extract(kpisRes);
        const drivers  = extract(driversRes);
        const vehicles = extract(vehiclesRes);
        const routes   = extract(routesRes);

        setStats({
          totalKPIs:      kpis.length,
          totalDrivers:   drivers.length,
          activeDrivers:  drivers.filter((d) => d.status === "ACTIVE").length,
          totalVehicles:  vehicles.length,
          activeVehicles: vehicles.filter((v) => v.status === "ACTIVE").length,
          totalRoutes:    routes.length,
        });

        // Vehicle status pie
        const vCount = vehicles.reduce((acc, v) => {
          acc[v.status] = (acc[v.status] || 0) + 1;
          return acc;
        }, {});
        setVehicleChart(Object.entries(vCount).map(([name, value]) => ({ name, value })));

        // Driver status bar
        const dCount = drivers.reduce((acc, d) => {
          acc[d.status] = (acc[d.status] || 0) + 1;
          return acc;
        }, {});
        setDriverChart(Object.entries(dCount).map(([name, count]) => ({ name, count })));

      } catch (err) {
        console.error("Ops dashboard error", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="app-shell">
      <Sidebar navItems={OPS_NAV} collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="app-main">
        <Navbar title="Operations Manager Dashboard" />

        <div className="app-content">

          {/* Welcome banner */}
          <div className="passenger-welcome-banner">
            <div>
              <div className="passenger-welcome-title">
                Welcome back, {user?.name || "Operations Manager"} 👋
              </div>
              <div className="passenger-welcome-sub">
                Monitor KPIs, drivers, vehicles and route performance.
              </div>
            </div>
          </div>

          {/* Stat cards */}
          {loading ? (
            <div className="skeleton-grid">
              {[...Array(6)].map((_, i) => <div key={i} className="skeleton-card" />)}
            </div>
          ) : (
            <div className="stat-grid">
              <StatCard icon="📈" label="KPIs Tracked"
                value={stats.totalKPIs}      color="#134e4a"
                sub="Performance indicators"
                onClick={() => navigate("/ops/kpis")} />
              <StatCard icon="🚌" label="Total Drivers"
                value={stats.totalDrivers}   color="#0891b2"
                sub={`${stats.activeDrivers} active`}
                onClick={() => navigate("/ops/drivers")} />
              <StatCard icon="✅" label="Active Drivers"
                value={stats.activeDrivers}  color="#16a34a"
                sub="Currently on duty"
                onClick={() => navigate("/ops/drivers")} />
              <StatCard icon="🚗" label="Total Vehicles"
                value={stats.totalVehicles}  color="#7c3aed"
                sub={`${stats.activeVehicles} active`}
                onClick={() => navigate("/ops/vehicles")} />
              <StatCard icon="✅" label="Active Vehicles"
                value={stats.activeVehicles} color="#f0a500"
                sub="Operational"
                onClick={() => navigate("/ops/vehicles")} />
              <StatCard icon="🗺️" label="Routes"
                value={stats.totalRoutes}    color="#0891b2"
                sub="Available routes"
                onClick={() => navigate("/ops/vehicles")} />
            </div>
          )}

          {/* Charts */}
          {!loading && (
            <div className="charts-grid">
              <ChartCard title="Vehicle Status">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={vehicleChart} cx="50%" cy="50%"
                      outerRadius={80} dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {vehicleChart.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Driver Status">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={driverChart} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#134e4a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>
          )}

          {/* Quick actions */}
          {!loading && (
            <div className="passenger-quick-actions">
              <div className="passenger-action-card" onClick={() => navigate("/ops/kpis")}>
                <div className="passenger-action-icon">📈</div>
                <div className="passenger-action-title">KPIs</div>
                <div className="passenger-action-desc">Create, view and update key performance indicators.</div>
              </div>
              <div className="passenger-action-card" onClick={() => navigate("/ops/assignments")}>
                <div className="passenger-action-icon">📌</div>
                <div className="passenger-action-title">Assignments</div>
                <div className="passenger-action-desc">Manage driver assignments — full CRUD access.</div>
              </div>
              <div className="passenger-action-card" onClick={() => navigate("/ops/maintenance-plans")}>
                <div className="passenger-action-icon">🛠️</div>
                <div className="passenger-action-title">Maintenance Plans</div>
                <div className="passenger-action-desc">Create and manage maintenance schedules.</div>
              </div>
              <div className="passenger-action-card" onClick={() => navigate("/ops/maintenance-records")}>
                <div className="passenger-action-icon">📝</div>
                <div className="passenger-action-title">Maintenance Records</div>
                <div className="passenger-action-desc">Create and manage service records.</div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default OpsDashboard;