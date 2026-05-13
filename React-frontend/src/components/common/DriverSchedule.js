import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../api/axiosConfig"; // still needed for stops timeline
import { getAllSchedules } from "../../services/driverServices";
import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/driverSchedule.css";

const STATUS_FILTERS = ["ALL", "PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"];

// ── Status badge ──────────────────────────────────────
const Badge = ({ status }) => {
  if (!status) return <span className="badge badge-sched-planned">—</span>;
  const classMap = {
    PLANNED:   "badge badge-sched-planned",
    ACTIVE:    "badge badge-sched-active",
    COMPLETED: "badge badge-sched-completed",
    CANCELLED: "badge badge-sched-cancelled",
  };
  return (
    <span className={classMap[status] || "badge badge-sched-planned"}>
      {status}
    </span>
  );
};

// ── Stops timeline ────────────────────────────────────
const StopsTimeline = ({ routeId, stopsCache, setStopsCache }) => {
  const [stops,   setStops]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!routeId) { setLoading(false); return; }

    if (stopsCache[routeId]) {
      setStops(stopsCache[routeId]);
      setLoading(false);
      return;
    }

    axiosInstance.get(`/route/route-getById-${routeId}`)
      .then(res => {
        const routeStops = res.data?.data?.routeStops || res.data?.routeStops || [];
        setStopsCache(prev => ({ ...prev, [routeId]: routeStops }));
        setStops(routeStops);
      })
      .catch(() => setStops([]))
      .finally(() => setLoading(false));
  }, [routeId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <div className="stops-loading">Loading stops...</div>;
  if (!stops || stops.length === 0) return (
    <div className="stops-loading">No stops available</div>
  );

  return (
    <div className="stops-timeline">
      {stops.map((stop, idx) => {
        const isFirst   = idx === 0;
        const isLast    = idx === stops.length - 1;
        const dotClass  = isFirst ? "stop-dot first" : isLast ? "stop-dot last"  : "stop-dot";
        const nameClass = isFirst ? "stop-name first": isLast ? "stop-name last" : "stop-name";
        return (
          <div key={idx} className="stop-item">
            <div className="stop-dot-wrap">
              <div className={dotClass} />
              {!isLast && <div className="stop-line" />}
            </div>
            <div className={nameClass}>{stop}</div>
          </div>
        );
      })}
    </div>
  );
};

// ── Schedule card ─────────────────────────────────────
const ScheduleCard = ({ schedule, stopsCache, setStopsCache }) => (
  <div className="schedule-detail-card">
    <div className="schedule-card-header">
      <div>
        <div className="schedule-card-route">
          {schedule.routeName || `Route #${schedule.routeId}`}
        </div>
        <div className="schedule-card-id">Schedule #{schedule.scheduleId}</div>
      </div>
      <Badge status={schedule.status} />
    </div>

    <div className="schedule-card-body">
      <div className="schedule-info-row">
        <span className="schedule-info-icon">🚌</span>
        <span className="schedule-info-label">Vehicle</span>
        <span className="schedule-info-value">
          {schedule.vehicleRegNumber || `#${schedule.vehicleId}`}
        </span>
      </div>
      <div className="schedule-info-row">
        <span className="schedule-info-icon">📡</span>
        <span className="schedule-info-label">Dispatcher</span>
        <span className="schedule-info-value">
          {schedule.dispatcherName || `#${schedule.dispatcherId}`}
        </span>
      </div>
      <div className="schedule-info-row">
        <span className="schedule-info-icon">📅</span>
        <span className="schedule-info-label">Date</span>
        <span className="schedule-info-value">{schedule.scheduleDate || "—"}</span>
      </div>
      <div className="schedule-info-row">
        <span className="schedule-info-icon">🕐</span>
        <span className="schedule-info-label">Time</span>
        <span className="schedule-info-value">
          {schedule.startTime && schedule.endTime
            ? `${schedule.startTime} – ${schedule.endTime}` : "—"}
        </span>
      </div>

      <div className="stops-section">
        <div className="stops-title">🗺️ Route Stops</div>
        <StopsTimeline
          routeId={schedule.routeId}
          stopsCache={stopsCache}
          setStopsCache={setStopsCache}
        />
      </div>
    </div>
  </div>
);

// ── Main Page ─────────────────────────────────────────
const DriverSchedule = () => {
  const { user } = useAuth();

  const [collapsed,  setCollapsed]  = useState(false);
  const [schedules,  setSchedules]  = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [filter,     setFilter]     = useState("ALL");
  const [stopsCache, setStopsCache] = useState({});
  const [toast,      setToast]      = useState(null);

  const showToast = (msg, type = "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Get all schedules directly — DRIVER has GET access to /route-schedules/**
      // Schedules are assigned by route+vehicle, not directly by driverId,
      // so we show all schedules for the driver to view their upcoming routes
      const schRes = await getAllSchedules();
      const allSchedules = schRes.data?.data || schRes.data || [];
      setSchedules(allSchedules);
    } catch (err) {
      console.error("DriverSchedule error:", err);
      showToast("Failed to load schedules");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = filter === "ALL"
    ? schedules
    : schedules.filter(s => s.status === filter);

  return (
    <div className="app-shell">
      <Sidebar active="/driver/schedules" collapsed={collapsed}
        setCollapsed={setCollapsed} role={user?.role} />

      <div className="app-main">
        <Navbar title="My Route Schedules" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">My Route Schedules</div>
              <div className="page-subtitle">
                {schedules.length} total ·{" "}
                {schedules.filter(s => s.status === "PLANNED").length} planned
              </div>
            </div>
          </div>

          <div className="filter-pills" style={{ marginBottom: 16 }}>
            {STATUS_FILTERS.map(f => (
              <button key={f}
                className={`filter-pill${filter === f ? " active" : ""}`}
                onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="loading-state">Loading your schedules...</div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🕐</div>
              <div className="empty-title">No schedules found</div>
              <div className="empty-sub">
                {filter === "ALL"
                  ? "You have no route schedules assigned yet."
                  : `No "${filter}" schedules.`}
              </div>
            </div>
          ) : (
            <div className="schedule-cards-grid">
              {filtered.map(s => (
                <ScheduleCard
                  key={s.scheduleId}
                  schedule={s}
                  stopsCache={stopsCache}
                  setStopsCache={setStopsCache}
                />
              ))}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default DriverSchedule;