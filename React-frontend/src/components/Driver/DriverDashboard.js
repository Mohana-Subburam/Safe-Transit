import React, { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosConfig";
import { getAllRoutes, getAllSchedules } from "../../services/driverServices"; // ✅ driverServices only
import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/dashboard.css";
import "../../assets/styles/driverDashboard.css";

const STATUS_FILTERS = ["ALL", "ASSIGNED", "ACTIVE", "COMPLETED", "CANCELLED"];

// ── Badge ─────────────────────────────────────────────
const Badge = ({ status }) => {
  const classMap = {
    ASSIGNED:  "driver-badge driver-badge-assigned",
    ACTIVE:    "driver-badge driver-badge-active",
    COMPLETED: "driver-badge driver-badge-completed",
    CANCELLED: "driver-badge driver-badge-cancelled",
  };
  return (
    <span className={classMap[status] || "driver-badge driver-badge-assigned"}>
      {status || "—"}
    </span>
  );
};

// ── Stat card ─────────────────────────────────────────
const StatCard = ({ icon, label, value, color }) => (
  <div className="stat-card" style={{ borderLeft: `4px solid ${color}` }}>
    <div className="stat-card-header">
      <div className="stat-card-label">{label}</div>
      <div className="stat-card-icon">{icon}</div>
    </div>
    <div className="stat-card-value" style={{ color }}>{value ?? "—"}</div>
  </div>
);

const fmt = (dt) => {
  if (!dt) return "—";
  return new Date(dt).toLocaleString("en-IN", {
    day: "2-digit", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
};

// ── Main Page ─────────────────────────────────────────
const DriverDashboard = () => {
  const { user } = useAuth();
  const hasFetched = useRef(false);

  const [collapsed,     setCollapsed]     = useState(false);
  const [loading,       setLoading]       = useState(true);
  const [driverProfile, setDriverProfile] = useState(null);
  const [assignments,   setAssignments]   = useState([]);
  const [schedules,     setSchedules]     = useState([]);
  const [statusFilter,  setStatusFilter]  = useState("ALL");

  useEffect(() => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    (async () => {
      try {
        // ── Step 1: Find this driver by matching email ─────────
        let driverId = null;
        try {
          // ✅ Correct endpoint matching adminServices.js
          const driversRes = await axiosInstance.get("/drivers/driver-getAll");
          const allDrivers = driversRes.data?.data || driversRes.data || [];
          const me = allDrivers.find(
            d => d.email?.toLowerCase() === user?.email?.toLowerCase()
          );
          if (me) {
            setDriverProfile(me);
            driverId = me.driverId;
          }
        } catch (err) {
          console.warn("Could not fetch driver list:", err.message);
        }

        // ── Step 2: Fetch assignments using driverId ───────────
        if (driverId) {
          try {
            const assignRes = await axiosInstance.get(
              `/driver-assignments/driver-${driverId}`
            );
            setAssignments(assignRes.data?.data || []);
          } catch (err) {
            console.warn("Could not fetch assignments:", err.message);
            setAssignments([]);
          }
        } else {
          setAssignments([]);
        }

        // ── Step 3: Fetch route schedules via driverServices ───
        // ✅ GET /route-schedules/schedule-getAll
        try {
          const schedRes = await getAllSchedules();
          setSchedules(schedRes.data?.data || schedRes.data || []);
        } catch {
          setSchedules([]);
        }

      } catch (err) {
        console.error("DriverDashboard error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const total     = assignments.length;
  const active    = assignments.filter(a => a.status === "ASSIGNED" || a.status === "ACTIVE").length;
  const completed = assignments.filter(a => a.status === "COMPLETED").length;
  const cancelled = assignments.filter(a => a.status === "CANCELLED").length;

  const filtered = statusFilter === "ALL"
    ? assignments
    : assignments.filter(a => a.status === statusFilter);

  return (
    <div className="app-shell">
      <Sidebar active="/driver/dashboard" collapsed={collapsed}
        setCollapsed={setCollapsed} role={user?.role} />

      <div className="app-main">
        <Navbar title="Driver Dashboard" />

        <div className="app-content">

          {/* ── Profile banner ── */}
          {!loading && (
            <div className="driver-profile-card">
              <div className="driver-profile-avatar">
                {user?.name?.charAt(0)?.toUpperCase() || "D"}
              </div>
              <div>
                <div className="driver-profile-name">
                  {driverProfile?.name || user?.name}
                  {driverProfile?.status && (
                    <span className="driver-profile-status-badge">
                      {driverProfile.status}
                    </span>
                  )}
                </div>
                <div className="driver-profile-meta">
                  {driverProfile?.licence    && <span className="driver-profile-meta-item">🪪 Licence: <strong>{driverProfile.licence}</strong></span>}
                  {driverProfile?.phone      && <span className="driver-profile-meta-item">📞 {driverProfile.phone}</span>}
                  {driverProfile?.bloodGroup && <span className="driver-profile-meta-item">🩸 {driverProfile.bloodGroup}</span>}
                  {user?.email               && <span className="driver-profile-meta-item">✉️ {user.email}</span>}
                </div>
              </div>
            </div>
          )}

          {/* ── Stat cards ── */}
          {loading ? (
            <div className="driver-skeleton-grid">
              {[...Array(4)].map((_, i) => <div key={i} className="driver-skeleton-card" />)}
            </div>
          ) : (
            <div className="stat-grid">
              <StatCard icon="📌" label="Total Assignments" value={total}     color="#134e4a" />
              <StatCard icon="🚌" label="Active"            value={active}    color="#0891b2" />
              <StatCard icon="✅" label="Completed"         value={completed} color="#16a34a" />
              <StatCard icon="❌" label="Cancelled"         value={cancelled} color="#dc2626" />
            </div>
          )}

          {/* ── My Assignments ── */}
          <div className="driver-section-header">
            <div className="driver-section-title">📌 My Assignments</div>
            <div className="driver-filter-bar">
              {STATUS_FILTERS.map(s => (
                <button key={s}
                  className={`driver-filter-btn${statusFilter === s ? " active" : ""}`}
                  onClick={() => setStatusFilter(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="driver-table-card">
            {loading ? (
              <div className="driver-loading">⏳ Loading assignments...</div>
            ) : filtered.length === 0 ? (
              <div className="driver-empty">
                <div className="driver-empty-icon">📭</div>
                <div className="driver-empty-title">No assignments found</div>
                <div className="driver-empty-sub">
                  {statusFilter === "ALL"
                    ? "You have no assignments yet."
                    : `No "${statusFilter}" assignments.`}
                </div>
              </div>
            ) : (
              <div className="driver-table-wrap">
                <table className="driver-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Vehicle</th>
                      <th>Route</th>
                      <th>Dispatcher</th>
                      <th>Assigned At</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((a, idx) => (
                      <tr key={a.assignId}>
                        <td className="cell-num">{idx + 1}</td>
                        <td>
                          <div className="cell-primary">{a.vehicleRegNumber || "—"}</div>
                          {a.vehicleId && <div className="cell-secondary">ID #{a.vehicleId}</div>}
                        </td>
                        <td>
                          <div className="cell-primary">{a.routeName || "—"}</div>
                          {a.routeId && <div className="cell-secondary">Route #{a.routeId}</div>}
                        </td>
                        <td>{a.dispatcherName || "—"}</td>
                        <td className="cell-muted">{fmt(a.assignedAt)}</td>
                        <td><Badge status={a.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* ── Route Schedules ── */}
          <div className="driver-section-title" style={{ marginBottom: 12 }}>
            🕐 Route Schedules
          </div>

          {loading ? (
            <div className="driver-skeleton-grid">
              {[...Array(3)].map((_, i) => <div key={i} className="driver-skeleton-card" />)}
            </div>
          ) : schedules.length === 0 ? (
            <div className="driver-empty">
              <div className="driver-empty-icon">🕐</div>
              <div className="driver-empty-title">No route schedules available</div>
            </div>
          ) : (
            <div className="driver-schedule-grid">
              {schedules.map(s => (
                <div key={s.scheduleId} className="driver-schedule-card">
                  <div className="driver-schedule-card-title">
                    🗺️ {s.routeName || `Route #${s.routeId}`}
                  </div>
                  <div className="driver-schedule-card-meta">
                    <span>🚌 Vehicle: {s.vehicleRegNumber || `#${s.vehicleId}`}</span>
                    <span>📅 Date: {s.scheduleDate || "—"}</span>
                    <span>🕐 Time: {s.startTime && s.endTime
                      ? `${s.startTime} – ${s.endTime}` : "—"}</span>
                    <span>
                      Status:{" "}
                      <strong style={{
                        color: s.status === "PLANNED" ? "#2563eb"
                          : s.status === "ACTIVE"  ? "#16a34a"
                          : "#6b7280"
                      }}>
                        {s.status || "—"}
                      </strong>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;