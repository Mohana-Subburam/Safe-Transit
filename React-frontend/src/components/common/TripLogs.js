import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllTripLogs, createTripLog, updateTripLog, deleteTripLog,
} from "../../services/adminServices";
import {
  getAllDrivers          as getDriversList,
  getAssignmentsByDriverId,
  getAllRoutes           as getDriverRoutes,
} from "../../services/driverServices";
import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/driverAssignments.css";

// ── Badge ─────────────────────────────────────────────
const Badge = ({ status }) => {
  if (!status) return <span className="badge badge-assign-assigned">—</span>;
  const classMap = {
    STARTED:     "badge badge-assign-assigned",
    IN_PROGRESS: "badge badge-assign-active",
    COMPLETED:   "badge badge-assign-completed",
    DELAYED:     "badge badge-assign-assigned",
    CANCELLED:   "badge badge-assign-cancelled",
  };
  return (
    <span className={classMap[status] || "badge badge-assign-assigned"}>
      {status.replace("_", " ")}
    </span>
  );
};

// ── Field ─────────────────────────────────────────────
const Field = ({ label, name, value, onChange, type = "text", required, readOnly }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <input type={type} name={name} value={value}
      onChange={onChange} autoComplete="off"
      readOnly={readOnly}
      style={readOnly ? { background: "#f5f5f5", cursor: "not-allowed" } : {}} />
  </div>
);

// ── SelectField ───────────────────────────────────────
const SelectField = ({ label, name, value, onChange, options, required }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <select name={name} value={value} onChange={onChange}>
      <option value="">Select</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

// ── Constants ─────────────────────────────────────────
const EMPTY_FORM = {
  assignmentKey: "",
  vehicleId:     "",
  driverId:      "",
  routeId:       "",
  distanceKm:    "",
  status:        "",
  startAt:       "",
  endAt:         "",
  notes:         "",
};

const STATUS_OPTIONS = [
  { value: "STARTED",     label: "Started" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED",   label: "Completed" },
  { value: "DELAYED",     label: "Delayed" },
  { value: "CANCELLED",   label: "Cancelled" },
];

const STATUS_FILTERS = ["ALL", "STARTED", "IN_PROGRESS", "COMPLETED", "DELAYED", "CANCELLED"];

// ── Modal (Driver only) ───────────────────────────────
const Modal = ({ mode, tripLog, onClose, onSave, saving, error,
  myAssignments, myDriverId, driverName, routes }) => {

  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (mode === "edit" && tripLog) {
      setForm({
        assignmentKey: "",
        vehicleId:  String(tripLog.vehicleId  || ""),
        driverId:   String(tripLog.driverId   || ""),
        routeId:    String(tripLog.routeId    || ""),
        distanceKm: tripLog.distanceKm || "",
        status:     tripLog.status     || "",
        startAt:    tripLog.startAt ? tripLog.startAt.slice(0, 16) : "",
        endAt:      tripLog.endAt   ? tripLog.endAt.slice(0, 16)   : "",
        notes:      tripLog.notes   || "",
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        driverId: myDriverId ? String(myDriverId) : "",
      });
    }
  }, [mode, tripLog, myDriverId]);

  const handleChange = e => {
    const { name, value } = e.target;
    if (name === "assignmentKey") {
      const [routeId, vehicleId] = value.split("|");
      const route = routes.find(r => String(r.routeId) === String(routeId));
      setForm(prev => ({
        ...prev,
        assignmentKey: value,
        routeId:       routeId   || "",
        vehicleId:     vehicleId || "",
        distanceKm:    route?.distanceKm || "",
      }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
  };

  const showTimings = form.status === "COMPLETED" || form.status === "DELAYED";
  const showNotes   = form.status === "DELAYED"   || form.status === "CANCELLED";

  const handleSubmit = () => {
    const payload = {
      vehicleId:  form.vehicleId  ? Number(form.vehicleId)  : null,
      driverId:   form.driverId   ? Number(form.driverId)   : null,
      routeId:    form.routeId    ? Number(form.routeId)    : null,
      distanceKm: form.distanceKm ? Number(form.distanceKm) : null,
      status:     form.status     || null,
      startAt:    showTimings && form.startAt ? form.startAt : null,
      endAt:      showTimings && form.endAt   ? form.endAt   : null,
      notes:      showNotes   && form.notes   ? form.notes   : null,
    };
    onSave(payload);
  };

  const assignmentOptions = myAssignments.map(a => {
    const route    = routes.find(r => String(r.routeId) === String(a.routeId));
    const distance = route?.distanceKm ? `${route.distanceKm} km` : "—";
    return {
      value: `${a.routeId}|${a.vehicleId}`,
      label: `${a.routeName || `Route #${a.routeId}`}  —  ${a.vehicleRegNumber || `#${a.vehicleId}`}  —  ${distance}`,
    };
  });

  const selectedAssignment = myAssignments.find(
    a => String(a.routeId)  === String(form.routeId) &&
         String(a.vehicleId) === String(form.vehicleId)
  );

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">
              {mode === "create" ? "Log New Trip" : "Edit Trip Log"}
            </div>
            <div className="modal-subtitle">
              {mode === "create"
                ? "Select your assignment, then fill in trip details"
                : "Update trip log information"}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {error && <div className="modal-error">{error}</div>}
          <div className="form-grid">

            <Field label="Driver" name="driverId"
              value={driverName || "—"} onChange={() => {}} readOnly />

            {mode === "create" && (
              <SelectField
                label="Assignment (Route — Vehicle — Distance)"
                name="assignmentKey" value={form.assignmentKey}
                onChange={handleChange} required
                options={assignmentOptions} />
            )}

            {(form.routeId || mode === "edit") && (
              <Field label="Route (auto-filled)" name="routeId"
                value={selectedAssignment?.routeName
                  || routes.find(r => String(r.routeId) === String(form.routeId))?.routeName
                  || form.routeId}
                onChange={() => {}} readOnly />
            )}

            {(form.vehicleId || mode === "edit") && (
              <Field label="Vehicle (auto-filled)" name="vehicleId"
                value={selectedAssignment?.vehicleRegNumber || form.vehicleId}
                onChange={() => {}} readOnly />
            )}

            {(form.distanceKm !== "" || mode === "edit") && (
              <Field label="Distance (km) — editable if actual differs"
                name="distanceKm" value={form.distanceKm}
                onChange={handleChange} type="number" required />
            )}

            <SelectField label="Status" name="status"
              value={form.status} onChange={handleChange} required
              options={STATUS_OPTIONS} />

            {showTimings && (
              <>
                <Field label="Start Time" name="startAt"
                  value={form.startAt} onChange={handleChange}
                  type="datetime-local" required />
                <Field label="End Time" name="endAt"
                  value={form.endAt} onChange={handleChange}
                  type="datetime-local" required />
              </>
            )}

            {showNotes && (
              <div className="form-field full">
                <label>
                  {form.status === "DELAYED" ? "Reason for Delay" : "Reason for Cancellation"}
                  <span className="req"> *</span>
                </label>
                <textarea name="notes" value={form.notes}
                  onChange={handleChange} rows={3}
                  style={{ resize: "vertical" }}
                  placeholder={
                    form.status === "DELAYED"
                      ? "Enter reason for delay..."
                      : "Enter reason for cancellation..."
                  } />
              </div>
            )}

          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSubmit} disabled={saving}>
            {saving ? "Saving..." : mode === "create" ? "Log Trip" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Delete Modal ──────────────────────────────────────
const DeleteModal = ({ tripLog, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete Trip Log</div>
        <div className="delete-message">
          Are you sure you want to delete Trip Log{" "}
          <strong>#{tripLog?.tripId}</strong>?
          This action cannot be undone.
        </div>
        <div className="modal-footer modal-footer-center">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  </div>
);

// ── Main Page ─────────────────────────────────────────
const TripLogs = () => {
  const { user } = useAuth();
  const isDriver     = user?.role === "DRIVER";
  const isDispatcher = user?.role === "DISPATCHER";
  const canEdit      = isDriver;

  const [collapsed,     setCollapsed]     = useState(false);
  const [tripLogs,      setTripLogs]      = useState([]);
  const [myAssignments, setMyAssignments] = useState([]);
  const [routes,        setRoutes]        = useState([]);
  const [myDriverId,    setMyDriverId]    = useState(null);
  const [driverName,    setDriverName]    = useState("");
  const [loading,       setLoading]       = useState(true);
  const [search,        setSearch]        = useState("");
  const [filter,        setFilter]        = useState("ALL");
  const [modal,         setModal]         = useState(null);
  const [selected,      setSelected]      = useState(null);
  const [saving,        setSaving]        = useState(false);
  const [deleting,      setDeleting]      = useState(false);
  const [showDel,       setShowDel]       = useState(false);
  const [modalErr,      setModalErr]      = useState("");
  const [toast,         setToast]         = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      if (isDriver) {
        // ── Step 1: Find driver profile first ───────
        const driversRes = await getDriversList();
        const allDrivers = driversRes.data?.data || driversRes.data || [];
        const me = allDrivers.find(
          d => d.email?.toLowerCase() === user?.email?.toLowerCase()
        );

        if (me) {
          setMyDriverId(me.driverId);
          setDriverName(me.name);

          // ── Step 2: Fetch routes for distance ───────
          const routesRes = await getDriverRoutes();
          setRoutes(routesRes.data || routesRes.data?.data || []);

          // ── Step 3: Fetch assignments — ACTIVE/ASSIGNED only ──
          const assignRes = await getAssignmentsByDriverId(me.driverId);
          const allAssignments = assignRes.data?.data || [];
          setMyAssignments(
            allAssignments.filter(a =>
              a.status === "ASSIGNED" || a.status === "ACTIVE"
            )
          );

          // ── Step 4: Fetch trip logs — filter by this driver ──
          const logsRes = await getAllTripLogs().catch(() => null);
          const allLogs = logsRes?.data?.data || [];
          setTripLogs(
            allLogs.filter(t => String(t.driverId) === String(me.driverId))
          );
        } else {
          setTripLogs([]);
        }
      } else {
        // ── Admin / Dispatcher: show all trip logs ───
        const logsRes = await getAllTripLogs().catch(() => null);
        setTripLogs(logsRes?.data?.data || []);
      }
    } catch {
      showToast("Failed to load trip logs", "error");
    } finally {
      setLoading(false);
    }
  }, [isDriver, user?.email]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const filtered = tripLogs.filter(t => {
    const q = search.toLowerCase();
    const matchSearch =
      t.driverName?.toLowerCase().includes(q) ||
      t.vehicleRegNumber?.toLowerCase().includes(q) ||
      t.routeName?.toLowerCase().includes(q) ||
      String(t.tripId)?.includes(search);
    return matchSearch && (filter === "ALL" || t.status === filter);
  });

  const handleCreate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await createTripLog(form);
      showToast("Trip log created successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to create trip log");
    } finally { setSaving(false); }
  };

  const handleUpdate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await updateTripLog(selected.tripId, form);
      showToast("Trip log updated successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to update trip log");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteTripLog(selected.tripId);
      showToast("Trip log deleted successfully");
      setShowDel(false); fetchAll();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete trip log", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };

  const activePath = isDriver     ? "/driver/trip-logs"     :
                     isDispatcher ? "/dispatcher/trip-logs" :
                                    "/admin/trip-logs";

  return (
    <div className="app-shell">
      <Sidebar active={activePath} collapsed={collapsed}
        setCollapsed={setCollapsed} role={user?.role} />

      <div className="app-main">
        <Navbar title="Trip Logs" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Trip Logs</div>
              <div className="page-subtitle">
                {tripLogs.length} total · {tripLogs.filter(t => t.status === "COMPLETED").length} completed
              </div>
            </div>
            {canEdit && (
              <button className="btn-add"
                onClick={() => { setSelected(null); setModalErr(""); setModal("create"); }}>
                + Log Trip
              </button>
            )}
          </div>

          <div className="search-bar">
            <input className="search-input" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by driver, vehicle or route..." />
            <div className="filter-pills">
              {STATUS_FILTERS.map(f => (
                <button key={f}
                  className={`filter-pill${filter === f ? " active" : ""}`}
                  onClick={() => setFilter(f)}>
                  {f.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>

          <div className="table-card">
            {loading ? (
              <div className="loading-state">Loading trip logs...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🚦</div>
                <div className="empty-title">No trip logs found</div>
                <div className="empty-sub">
                  {search
                    ? "Try a different search term"
                    : canEdit ? "Click '+ Log Trip' to get started" : "No trip logs available"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["#", "Driver", "Vehicle", "Route",
                        "Distance", "Start", "End",
                        "Status", "Notes", "Actions"].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(t => (
                      <tr key={t.tripId}>
                        <td>#{t.tripId}</td>
                        <td>{t.driverName        || "—"}</td>
                        <td>{t.vehicleRegNumber  || "—"}</td>
                        <td>{t.routeName         || "—"}</td>
                        <td>{t.distanceKm != null ? `${t.distanceKm} km` : "—"}</td>
                        <td>{t.startAt ? new Date(t.startAt).toLocaleString() : "—"}</td>
                        <td>{t.endAt   ? new Date(t.endAt).toLocaleString()   : "—"}</td>
                        <td><Badge status={t.status} /></td>
                        <td>
                          <div style={{ maxWidth: 150, overflow: "hidden",
                            textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                            title={t.notes}>
                            {t.notes || "—"}
                          </div>
                        </td>
                        <td>
                          <div className="action-btns">
                            {canEdit ? (
                              <>
                                <button className="btn-edit"
                                  onClick={() => {
                                    setSelected(t);
                                    setModalErr("");
                                    setModal("edit");
                                  }}>Edit</button>
                                <button className="btn-delete"
                                  onClick={() => {
                                    setSelected(t);
                                    setShowDel(true);
                                  }}>Delete</button>
                              </>
                            ) : (
                              <span className="cell-secondary">View only</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {!loading && filtered.length > 0 && (
            <div className="result-count">
              Showing {filtered.length} of {tripLogs.length} trip logs
            </div>
          )}

        </div>
      </div>

      {canEdit && (modal === "create" || modal === "edit") && (
        <Modal mode={modal} tripLog={selected}
          onClose={() => setModal(null)}
          onSave={modal === "create" ? handleCreate : handleUpdate}
          saving={saving} error={modalErr}
          myAssignments={myAssignments}
          myDriverId={myDriverId}
          driverName={driverName}
          routes={routes} />
      )}

      {canEdit && showDel && (
        <DeleteModal tripLog={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting} />
      )}
    </div>
  );
};

export default TripLogs;