// src/pages/PassengerRoutes.js
import React, { useEffect, useState, useCallback } from "react";
import { getAllRoutes, getAllRouteSchedules } from "../../services/passengerServices";
import PassengerSidebar from "../common/PassengerSidebar";
import Navbar            from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/passengerDashboard.css";

const ScheduleBadge = ({ status }) => {
  const cls = {
    ACTIVE:      "badge badge-active",
    SCHEDULED:   "badge badge-assigned",
    PLANNED:     "badge badge-assigned",
    IN_PROGRESS: "badge badge-schedule-inprogress",
    COMPLETED:   "badge badge-schedule-completed",
    CANCELLED:   "badge badge-schedule-cancelled",
    INACTIVE:    "badge badge-inactive",
  };
  return (
    <span className={cls[status] || "badge badge-inactive"}>
      {status?.replace(/_/g, " ") || "—"}
    </span>
  );
};

const StopsList = ({ stops }) => {
  if (!stops || stops.length === 0) return <span>—</span>;
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
      {stops.map((stop, i) => (
        <span key={i} style={{
          background: "#f0fdfb", border: "1px solid #99f6e4",
          borderRadius: "6px", padding: "2px 8px",
          fontSize: "12px", color: "#134e4a", whiteSpace: "nowrap"
        }}>
          {i + 1}. {stop}
        </span>
      ))}
    </div>
  );
};

const PassengerRoutes = () => {
  const [collapsed,  setCollapsed]  = useState(false);
  const [rows,       setRows]       = useState([]); // flat merged rows
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [toast,      setToast]      = useState(null);

  const showToast = (msg, type = "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [routesRes, schedulesRes] = await Promise.allSettled([
        getAllRoutes(),
        getAllRouteSchedules(),
      ]);

      const rawRoutes    = routesRes.status    === "fulfilled" ? (routesRes.value?.data            ?? []) : [];
      const rawSchedules = schedulesRes.status === "fulfilled" ? (schedulesRes.value?.data?.data   ?? []) : [];

      // Build a routeId → Route map for quick lookup
      const routeMap = {};
      rawRoutes.forEach((r) => { routeMap[r.routeId] = r; });

      // One row per schedule — only schedules whose routeId exists in the Route table
      const merged = rawSchedules
        .filter((s) => routeMap[s.routeId])
        .map((s) => {
          const route = routeMap[s.routeId];
          const stops = route.routeStops ?? [];
          return {
            scheduleId:     s.scheduleId,
            routeId:        route.routeId,
            routeName:      route.routeName,
            firstStop:      stops[0]              || "—",
            lastStop:       stops[stops.length-1] || "—",
            distanceKm:     route.distanceKm,
            allStops:       stops,
            scheduleDate:   s.scheduleDate,
            startTime:      s.startTime,
            endTime:        s.endTime,
            vehicleRegNumber: s.vehicleRegNumber,
            status:         s.status,
          };
        });

      setRows(merged);
    } catch {
      showToast("Failed to load routes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filtered = rows.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.routeName?.toLowerCase().includes(q)  ||
      r.firstStop?.toLowerCase().includes(q)  ||
      r.lastStop?.toLowerCase().includes(q)   ||
      r.vehicleRegNumber?.toLowerCase().includes(q) ||
      String(r.routeId).includes(search)
    );
  });

  return (
    <div className="app-shell">
      <PassengerSidebar
        active="/passenger/routes"
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div className="app-main">
        <Navbar title="Routes & Schedules" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Routes & Schedules</div>
              <div className="page-subtitle">
                {filtered.length} scheduled route(s) available
              </div>
            </div>
          </div>

          <div className="search-bar">
            <input
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by route name, stop or vehicle..."
            />
          </div>

          <div className="table-card">
            {loading ? (
              <div className="loading-state">Loading routes...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🗺️</div>
                <div className="empty-title">No scheduled routes found</div>
                <div className="empty-sub">
                  {search ? "Try a different search term" : "No routes have been scheduled yet"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Route", "From", "To", "Distance", "All Stops", "Date", "Start", "End", "Vehicle", "Status"].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr key={r.scheduleId}>
                        <td>
                          <div className="cell-avatar">
                            <div className="route-icon">🗺️</div>
                            <div>
                              <div className="cell-primary">{r.routeName || `Route #${r.routeId}`}</div>
                              <div className="cell-secondary">ID #{r.routeId} · Sch #{r.scheduleId}</div>
                            </div>
                          </div>
                        </td>
                        <td><div className="cell-primary">{r.firstStop}</div></td>
                        <td><div className="cell-primary">{r.lastStop}</div></td>
                        <td>{r.distanceKm ? `${r.distanceKm} km` : "—"}</td>
                        <td><StopsList stops={r.allStops} /></td>
                        <td>{r.scheduleDate || "—"}</td>
                        <td>{r.startTime    || "—"}</td>
                        <td>{r.endTime      || "—"}</td>
                        <td>{r.vehicleRegNumber || "—"}</td>
                        <td><ScheduleBadge status={r.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {!loading && filtered.length > 0 && (
            <div className="result-count">
              Showing {filtered.length} schedule(s)
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default PassengerRoutes;