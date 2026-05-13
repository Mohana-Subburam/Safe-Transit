// src/components/FleetManager/FleetDashboard.js
import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getAllVehicles,
  getAllMaintenancePlans,
  getAllMaintenanceRecords,
  getOverduePlans,
} from "../../services/fleetServices";
import Sidebar, { FLEET_NAV } from "../common/Sidebar";
import Navbar from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/dashboard.css";
import {
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#134e4a", "#2dd4bf", "#f0a500", "#f87171", "#7c3aed", "#0891b2"];

// ── Stat Card — same as other dashboards ──────────────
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
const FleetDashboard = () => {
  const navigate   = useNavigate();
  const { user }   = useAuth();
  const hasFetched = useRef(false);

  const [collapsed,    setCollapsed]    = useState(false);
  const [loading,      setLoading]      = useState(true);
  const [stats,        setStats]        = useState({});
  const [vehicleChart, setVehicleChart] = useState([]);
  const [planChart,    setPlanChart]    = useState([]);

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    (async () => {
      try {
        const [vehiclesRes, plansRes, recordsRes, overdueRes] =
          await Promise.allSettled([
            getAllVehicles(),
            getAllMaintenancePlans(),
            getAllMaintenanceRecords(),
            getOverduePlans(),
          ]);

        const vehicles = extract(vehiclesRes);
        const plans    = extract(plansRes);
        const records  = extract(recordsRes);
        const overdue  = extract(overdueRes);

        setStats({
          totalVehicles:  vehicles.length,
          activeVehicles: vehicles.filter((v) => v.status === "ACTIVE").length,
          totalPlans:     plans.length,
          overduePlans:   overdue.length,
          totalRecords:   records.length,
        });

        // Vehicle status pie
        const vCount = vehicles.reduce((acc, v) => {
          acc[v.status] = (acc[v.status] || 0) + 1;
          return acc;
        }, {});
        setVehicleChart(Object.entries(vCount).map(([name, value]) => ({ name, value })));

        // Plan status bar
        const pCount = plans.reduce((acc, p) => {
          acc[p.status] = (acc[p.status] || 0) + 1;
          return acc;
        }, {});
        setPlanChart(Object.entries(pCount).map(([name, count]) => ({ name, count })));

      } catch (err) {
        console.error("Fleet dashboard error", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="app-shell">

      {/* Use shared Sidebar with FLEET_NAV — no separate sidebar needed */}
      <Sidebar
        navItems={FLEET_NAV}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div className="app-main">
        <Navbar title="Fleet Manager Dashboard" />

        <div className="app-content">

          {/* Welcome banner */}
          <div className="passenger-welcome-banner">
            <div>
              <div className="passenger-welcome-title">
                Welcome back, {user?.name || "Fleet Manager"} 👋
              </div>
              <div className="passenger-welcome-sub">
                Monitor vehicles, maintenance plans and service records.
              </div>
            </div>
          </div>

          {/* Stat cards */}
          {loading ? (
            <div className="skeleton-grid">
              {[...Array(5)].map((_, i) => <div key={i} className="skeleton-card" />)}
            </div>
          ) : (
            <div className="stat-grid">
              <StatCard icon="🚗" label="Total Vehicles"
                value={stats.totalVehicles}  color="#134e4a"
                sub="Fleet size"
                onClick={() => navigate("/fleet/vehicles")} />
              <StatCard icon="✅" label="Active Vehicles"
                value={stats.activeVehicles} color="#16a34a"
                sub="Currently operational"
                onClick={() => navigate("/fleet/vehicles")} />
              <StatCard icon="📋" label="Maintenance Plans"
                value={stats.totalPlans}     color="#0891b2"
                sub="Scheduled plans"
                onClick={() => navigate("/fleet/maintenance-plans")} />
              <StatCard icon="⚠️" label="Overdue Plans"
                value={stats.overduePlans}   color="#f0a500"
                sub={stats.overduePlans > 0 ? "Needs attention" : "All on track"}
                subClass={stats.overduePlans > 0 ? "overdue" : "ok"}
                onClick={() => navigate("/fleet/maintenance-plans")} />
              <StatCard icon="🔧" label="Maintenance Records"
                value={stats.totalRecords}   color="#7c3aed"
                sub="Completed work"
                onClick={() => navigate("/fleet/maintenance-records")} />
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

              <ChartCard title="Maintenance Plans by Status">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={planChart} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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
              <div className="passenger-action-card" onClick={() => navigate("/fleet/vehicles")}>
                <div className="passenger-action-icon">🚗</div>
                <div className="passenger-action-title">Manage Vehicles</div>
                <div className="passenger-action-desc">View and update vehicle status and details.</div>
              </div>
              <div className="passenger-action-card" onClick={() => navigate("/fleet/maintenance-plans")}>
                <div className="passenger-action-icon">🛠️</div>
                <div className="passenger-action-title">Maintenance Plans</div>
                <div className="passenger-action-desc">Track and manage scheduled maintenance plans.</div>
              </div>
              <div className="passenger-action-card" onClick={() => navigate("/fleet/maintenance-records")}>
                <div className="passenger-action-icon">📝</div>
                <div className="passenger-action-title">Maintenance Records</div>
                <div className="passenger-action-desc">View completed maintenance service records.</div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default FleetDashboard;