// src/pages/PassengerDashboard.js
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  getAllRoutes,
  getAllRouteSchedules,
  getMyReports,
  getPassengerProfile,
} from "../../services/passengerServices";
import PassengerSidebar from "../common/PassengerSidebar";
import Navbar            from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/dashboard.css";
import "../../assets/styles/passengerDashboard.css";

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

const PassengerDashboard = () => {
  const navigate         = useNavigate();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [loading,   setLoading]   = useState(true);
  const [stats,     setStats]     = useState({});

  useEffect(() => {
    (async () => {
      try {
        // Step 1: resolve the real passengerId from the Passenger table
        // user.userId is from the User (auth) table — not the same as passengerId
        const profileRes  = await getPassengerProfile();
        const allPassengers = profileRes.data?.data ?? profileRes.data ?? [];
        const myProfile   = allPassengers.find((p) => p.email === user?.email);
        const passengerId = myProfile?.passengerId;

        // Step 2: fetch routes, schedules, and this passenger's reports in parallel
        const [routesRes, schedulesRes, reportsRes] = await Promise.allSettled([
          getAllRoutes(),
          getAllRouteSchedules(),
          passengerId ? getMyReports(passengerId) : Promise.resolve({ data: { data: [] } }),
        ]);

        const routes    = routesRes.status    === "fulfilled" ? (routesRes.value?.data            ?? []) : [];
        const schedules = schedulesRes.status === "fulfilled" ? (schedulesRes.value?.data?.data   ?? []) : [];
        const reports   = reportsRes.status   === "fulfilled"
          ? (reportsRes.value?.data?.data ?? reportsRes.value?.data ?? []) : [];

        const pending = reports.filter(
          (r) => r.status === "SUBMITTED" || r.status === "PENDING_VERIFICATION"
        ).length;

        setStats({ routes: routes.length, schedules: schedules.length, reports: reports.length, pending });
      } catch (err) {
        console.error("Passenger dashboard error", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [user?.email]);

  const handleLogout = () => { logout(); window.location.href = "/login"; };

  return (
    <div className="app-shell">
      <PassengerSidebar active="/passenger/dashboard" collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="app-main">
        <Navbar title="Passenger Dashboard" user={user} onLogout={handleLogout} />

        <div className="app-content">

          <div className="passenger-welcome-banner">
            <div>
              <div className="passenger-welcome-title">Welcome back, {user?.name || "Passenger"} 👋</div>
              <div className="passenger-welcome-sub">Browse routes and schedules, or file a report about your journey.</div>
            </div>
            <button className="passenger-file-report-btn" onClick={() => navigate("/passenger/reports")}>
              + File a Report
            </button>
          </div>

          {loading ? (
            <div className="skeleton-grid">
              {[...Array(4)].map((_, i) => <div key={i} className="skeleton-card" />)}
            </div>
          ) : (
            <div className="stat-grid">
              <StatCard icon="🗺️" label="Available Routes"  value={stats.routes}    color="#134e4a" sub="Click to browse"        onClick={() => navigate("/passenger/routes")} />
              <StatCard icon="🕐" label="Route Schedules"   value={stats.schedules} color="#0891b2" sub="View timings"            onClick={() => navigate("/passenger/routes")} />
              <StatCard icon="📋" label="My Reports"        value={stats.reports}   color="#7c3aed" sub="All submissions"         onClick={() => navigate("/passenger/my-reports")} />
              <StatCard icon="⏳" label="Pending Review"    value={stats.pending}   color="#f0a500"
                sub={stats.pending > 0 ? "Awaiting response" : "All resolved"}
                subClass={stats.pending > 0 ? "overdue" : "ok"}
                onClick={() => navigate("/passenger/reports")} />
            </div>
          )}

          {!loading && (
            <div className="passenger-quick-actions">
              <div className="passenger-action-card" onClick={() => navigate("/passenger/routes")}>
                <div className="passenger-action-icon">🗺️</div>
                <div className="passenger-action-title">Browse Routes</div>
                <div className="passenger-action-desc">View all available routes and click any route to see its schedules.</div>
              </div>
              <div className="passenger-action-card" onClick={() => navigate("/passenger/reports")}>
                <div className="passenger-action-icon">📋</div>
                <div className="passenger-action-title">My Reports</div>
                <div className="passenger-action-desc">Track your submitted reports or file a new one about a bus or route.</div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default PassengerDashboard;