import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllRouteSchedules, createRouteSchedule,
  updateRouteSchedule, deleteRouteSchedule,
  getAllRoutes, getAllVehicles, getAllDispatchers,
} from "../../services/adminServices";
import {
  getAllSchedules as getDriverSchedules,
  getAllRoutes    as getDriverRoutes,
} from "../../services/driverServices";

import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/routeSchedules.css";

// ── Badge ─────────────────────────────────────────────
const Badge = ({ status }) => {
  const classMap = {
    PLANNED:   "badge badge-schedule-planned",
    ACTIVE:    "badge badge-schedule-active",
    COMPLETED: "badge badge-schedule-completed",
    CANCELLED: "badge badge-schedule-cancelled",
  };
  return (
    <span className={classMap[status] || "badge badge-schedule-planned"}>
      {status || "—"}
    </span>
  );
};

const Field = ({ label, name, value, onChange, type = "text", required }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <input type={type} name={name} value={value}
      onChange={onChange} autoComplete="off" />
  </div>
);

const SelectField = ({ label, name, value, onChange, options, required }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <select name={name} value={value} onChange={onChange}>
      <option value="">Select</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

const EMPTY_FORM = {
  routeId: "", vehicleId: "", dispatcherId: "",
  scheduleDate: "", startTime: "", endTime: "",
};

const STATUS_OPTIONS = [
  { value: "PLANNED",   label: "Planned" },
  { value: "ACTIVE",    label: "Active" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

const STATUS_FILTERS = ["ALL", "PLANNED", "ACTIVE", "COMPLETED", "CANCELLED"];

// ── Modal ─────────────────────────────────────────────
const Modal = ({ mode, schedule, onClose, onSave, saving, error,
<<<<<<< HEAD
  routes, vehicles, dispatchers }) => {
=======
  routes, vehicles, dispatchers, isDispatcherRole, myDispatcherId }) => {

>>>>>>> 434461f (Trip Log)
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (mode === "edit" && schedule) {
      setForm({
        routeId:      schedule.routeId      || "",
        vehicleId:    schedule.vehicleId    || "",
        dispatcherId: schedule.dispatcherId || "",
        scheduleDate: schedule.scheduleDate || "",
        startTime:    schedule.startTime    || "",
        endTime:      schedule.endTime      || "",
        status:       schedule.status       || "",
      });
<<<<<<< HEAD
    } else { setForm(EMPTY_FORM); }
  }, [mode, schedule]);
=======
    } else {
      setForm({
        ...EMPTY_FORM,
        // Auto-fill dispatcher for dispatcher role
        dispatcherId: isDispatcherRole && myDispatcherId ? myDispatcherId : "",
      });
    }
  }, [mode, schedule, isDispatcherRole, myDispatcherId]);
>>>>>>> 434461f (Trip Log)

  const handleChange = e =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = () => {
    const payload = {
      routeId:      form.routeId      ? Number(form.routeId)      : null,
      vehicleId:    form.vehicleId    ? Number(form.vehicleId)    : null,
<<<<<<< HEAD
      dispatcherId: form.dispatcherId ? Number(form.dispatcherId) : null,
=======
      dispatcherId: isDispatcherRole
        ? (myDispatcherId ? Number(myDispatcherId) : null)
        : (form.dispatcherId ? Number(form.dispatcherId) : null),
>>>>>>> 434461f (Trip Log)
      scheduleDate: form.scheduleDate,
      startTime:    form.startTime,
      endTime:      form.endTime,
    };
    if (mode === "edit") payload.status = form.status;
    onSave(payload);
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">
              {mode === "create" ? "Add New Schedule" : "Edit Schedule"}
            </div>
            <div className="modal-subtitle">
              {mode === "create"
                ? "Fill in the details to create a new route schedule"
                : "Update schedule information"}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {error && <div className="modal-error">{error}</div>}
          <div className="form-grid">
            <SelectField label="Route" name="routeId" value={form.routeId}
<<<<<<< HEAD
              onChange={handleChange} required
              options={routes.map(r => ({ value: r.routeId, label: r.routeName }))} />
=======
  onChange={handleChange} required
  options={routes
    .filter(r => r.routeStatus === "ACTIVE")
    .map(r => ({ value: r.routeId, label: r.routeName }))} />
>>>>>>> 434461f (Trip Log)
            <SelectField label="Vehicle" name="vehicleId" value={form.vehicleId}
              onChange={handleChange} required
              options={vehicles.map(v => ({
                value: v.vehicleId,
                label: `${v.regNumber} — ${v.model}`,
              }))} />
<<<<<<< HEAD
            <SelectField label="Dispatcher" name="dispatcherId" value={form.dispatcherId}
              onChange={handleChange} required
              options={dispatchers.map(d => ({ value: d.dispatcherId, label: d.name }))} />
=======

            {/* Dispatcher — hidden for dispatcher role, auto-filled */}
            {!isDispatcherRole ? (
              <SelectField label="Dispatcher" name="dispatcherId"
                value={form.dispatcherId} onChange={handleChange} required
                options={dispatchers.map(d => ({ value: d.dispatcherId, label: d.name }))} />
            ) : (
              <div className="form-field">
                <label>Dispatcher</label>
                <input
                  readOnly
                  value={dispatchers.find(d => String(d.dispatcherId) === String(myDispatcherId))?.name || "Auto-filled"}
                  style={{ background: "#f5f5f5", cursor: "not-allowed" }}
                />
              </div>
            )}

>>>>>>> 434461f (Trip Log)
            <Field label="Schedule date" name="scheduleDate" value={form.scheduleDate}
              onChange={handleChange} type="date" required />
            <Field label="Start time" name="startTime" value={form.startTime}
              onChange={handleChange} type="time" required />
            <Field label="End time" name="endTime" value={form.endTime}
              onChange={handleChange} type="time" required />
            {mode === "edit" && (
              <SelectField label="Status" name="status" value={form.status}
                onChange={handleChange} options={STATUS_OPTIONS} />
            )}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSubmit} disabled={saving}>
            {saving ? "Saving..." : mode === "create" ? "Create Schedule" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Delete Modal ──────────────────────────────────────
const DeleteModal = ({ schedule, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete Schedule</div>
        <div className="delete-message">
          Are you sure you want to delete this schedule for{" "}
          <strong>{schedule?.routeName || `Schedule #${schedule?.scheduleId}`}</strong>?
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
const RouteSchedules = () => {
  const { user } = useAuth();
  const isDriver     = user?.role === "DRIVER";
  const isDispatcher = user?.role === "DISPATCHER";
<<<<<<< HEAD
  const isOpsManager = user?.role === "OPERATIONS_MANAGER"; // read-only
  const isReadOnly   = isDriver || isOpsManager;
const activePath   = isDriver     ? "/driver/schedules"     :
                     isDispatcher ? "/dispatcher/schedules" :
                                    "/admin/route-schedules";

  const [collapsed,   setCollapsed]   = useState(false);
  const [schedules,   setSchedules]   = useState([]);
  const [routes,      setRoutes]      = useState([]);
  const [vehicles,    setVehicles]    = useState([]);
  const [dispatchers, setDispatchers] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState("");
  const [filter,      setFilter]      = useState("ALL");
  const [modal,       setModal]       = useState(null);
  const [selected,    setSelected]    = useState(null);
  const [saving,      setSaving]      = useState(false);
  const [deleting,    setDeleting]    = useState(false);
  const [showDel,     setShowDel]     = useState(false);
  const [modalErr,    setModalErr]    = useState("");
  const [toast,       setToast]       = useState(null);
=======
  const isOpsManager = user?.role === "OPERATIONS_MANAGER";
  const isReadOnly   = isDriver || isOpsManager;
  const activePath   = isDriver     ? "/driver/schedules"     :
                       isDispatcher ? "/dispatcher/schedules" :
                                      "/admin/route-schedules";

  const [collapsed,      setCollapsed]      = useState(false);
  const [schedules,      setSchedules]      = useState([]);
  const [routes,         setRoutes]         = useState([]);
  const [vehicles,       setVehicles]       = useState([]);
  const [dispatchers,    setDispatchers]    = useState([]);
  const [myDispatcherId, setMyDispatcherId] = useState(null);
  const [loading,        setLoading]        = useState(true);
  const [search,         setSearch]         = useState("");
  const [filter,         setFilter]         = useState("ALL");
  const [modal,          setModal]          = useState(null);
  const [selected,       setSelected]       = useState(null);
  const [saving,         setSaving]         = useState(false);
  const [deleting,       setDeleting]       = useState(false);
  const [showDel,        setShowDel]        = useState(false);
  const [modalErr,       setModalErr]       = useState("");
  const [toast,          setToast]          = useState(null);
>>>>>>> 434461f (Trip Log)

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      if (isDriver) {
<<<<<<< HEAD
        // DRIVER: read-only — use driverServices (GET /route-schedules/schedule-getAll
        //                                     and GET /route/getAllRoutes)
=======
>>>>>>> 434461f (Trip Log)
        const [schRes, routeRes] = await Promise.allSettled([
          getDriverSchedules(),
          getDriverRoutes(),
        ]);
        setSchedules(schRes.status   === "fulfilled" ? schRes.value.data?.data   || schRes.value.data   || [] : []);
        setRoutes(   routeRes.status === "fulfilled" ? routeRes.value.data?.data || routeRes.value.data  || [] : []);
<<<<<<< HEAD

      } else {
        // Admin/Dispatcher: fetch everything for dropdowns
=======
      } else {
>>>>>>> 434461f (Trip Log)
        const [schRes, routeRes, vehRes, dispRes] = await Promise.allSettled([
          getAllRouteSchedules(),
          getAllRoutes(),
          getAllVehicles(),
          getAllDispatchers(),
        ]);
<<<<<<< HEAD
        setSchedules(   schRes.status   === "fulfilled" ? schRes.value.data?.data   || schRes.value.data   || [] : []);
        setRoutes(      routeRes.status === "fulfilled" ? routeRes.value.data        || [] : []);
        setVehicles(    vehRes.status   === "fulfilled" ? vehRes.value.data?.data    || vehRes.value.data   || [] : []);
        setDispatchers( dispRes.status  === "fulfilled" ? dispRes.value.data?.data   || dispRes.value.data  || [] : []);
=======
        setSchedules(schRes.status   === "fulfilled" ? schRes.value.data?.data   || schRes.value.data   || [] : []);
        setRoutes(   routeRes.status === "fulfilled" ? routeRes.value.data        || [] : []);
        setVehicles( vehRes.status   === "fulfilled" ? vehRes.value.data?.data    || vehRes.value.data   || [] : []);

        const allDispatchers = dispRes.status === "fulfilled"
          ? dispRes.value.data?.data || dispRes.value.data || []
          : [];
        setDispatchers(allDispatchers);

        // Auto-find dispatcher ID for logged-in dispatcher
        if (isDispatcher) {
          const me = allDispatchers.find(
            d => d.email?.toLowerCase() === user?.email?.toLowerCase()
              || d.name?.toLowerCase()  === user?.name?.toLowerCase()
          );
          if (me) setMyDispatcherId(me.dispatcherId);
        }
>>>>>>> 434461f (Trip Log)
      }
    } catch {
      showToast("Failed to load schedules", "error");
    } finally { setLoading(false); }
<<<<<<< HEAD
  }, [isDriver]);
=======
  }, [isDriver, isDispatcher, user?.email, user?.name]);
>>>>>>> 434461f (Trip Log)

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const filtered = schedules.filter(s => {
    const q = search.toLowerCase();
    const matchSearch =
      s.routeName?.toLowerCase().includes(q) ||
      s.vehicleRegNumber?.toLowerCase().includes(q) ||
      s.dispatcherName?.toLowerCase().includes(q) ||
      s.scheduleDate?.includes(search);
    return matchSearch && (filter === "ALL" || s.status === filter);
  });

  const handleCreate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await createRouteSchedule(form);
      showToast("Schedule created successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to create schedule");
    } finally { setSaving(false); }
  };

  const handleUpdate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await updateRouteSchedule(selected.scheduleId, form);
      showToast("Schedule updated successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to update schedule");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteRouteSchedule(selected.scheduleId);
      showToast("Schedule deleted successfully");
      setShowDel(false); fetchAll();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete schedule", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };

  return (
    <div className="app-shell">
      <Sidebar active={activePath} collapsed={collapsed}
        setCollapsed={setCollapsed} role={user?.role} />

      <div className="app-main">
        <Navbar title="Route Schedules" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Route Schedules</div>
              <div className="page-subtitle">
                {schedules.length} total ·{" "}
                {schedules.filter(s => s.status === "PLANNED").length} planned
              </div>
            </div>
            {!isReadOnly && (
              <button className="btn-add"
                onClick={() => { setSelected(null); setModalErr(""); setModal("create"); }}>
                + Add Schedule
              </button>
            )}
          </div>

          <div className="search-bar">
            <input className="search-input" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by route, vehicle or dispatcher..." />
            <div className="filter-pills">
              {STATUS_FILTERS.map(f => (
                <button key={f}
                  className={`filter-pill${filter === f ? " active" : ""}`}
                  onClick={() => setFilter(f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className="table-card">
            {loading ? (
              <div className="loading-state">Loading schedules...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🕐</div>
                <div className="empty-title">No schedules found</div>
                <div className="empty-sub">
                  {search ? "Try a different search term"
                    : isDriver ? "No route schedules available."
                    : "Click '+ Add Schedule' to get started"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Schedule", "Vehicle", "Dispatcher", "Date", "Time", "Status",
                        ...(!isReadOnly ? ["Actions"] : [])].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(s => (
                      <tr key={s.scheduleId}>
                        <td>
                          <div className="cell-avatar">
                            <div className="schedule-icon">🕐</div>
                            <div>
                              <div className="schedule-date">
                                {s.routeName || `Route #${s.routeId}`}
                              </div>
                              <div className="schedule-time">ID #{s.scheduleId}</div>
                            </div>
                          </div>
                        </td>
                        <td>{s.vehicleRegNumber || s.vehicleId    || "—"}</td>
                        <td>{s.dispatcherName   || s.dispatcherId || "—"}</td>
                        <td>{s.scheduleDate     || "—"}</td>
                        <td>{s.startTime && s.endTime
                          ? `${s.startTime} – ${s.endTime}` : "—"}</td>
                        <td><Badge status={s.status} /></td>
                        {!isReadOnly && (
                          <td>
                            <div className="action-btns">
                              <button className="btn-edit"
                                onClick={() => { setSelected(s); setModalErr(""); setModal("edit"); }}>
                                Edit
                              </button>
                              <button className="btn-delete"
                                onClick={() => { setSelected(s); setShowDel(true); }}>
                                Delete
                              </button>
                            </div>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {!loading && filtered.length > 0 && (
            <div className="result-count">
              Showing {filtered.length} of {schedules.length} schedules
            </div>
          )}

        </div>
      </div>

      {!isDriver && (modal === "create" || modal === "edit") && (
        <Modal mode={modal} schedule={selected}
          onClose={() => setModal(null)}
          onSave={modal === "create" ? handleCreate : handleUpdate}
          saving={saving} error={modalErr}
<<<<<<< HEAD
          routes={routes} vehicles={vehicles} dispatchers={dispatchers} />
=======
          routes={routes} vehicles={vehicles}
          dispatchers={dispatchers}
          isDispatcherRole={isDispatcher}
          myDispatcherId={myDispatcherId} />
>>>>>>> 434461f (Trip Log)
      )}

      {!isDriver && showDel && (
        <DeleteModal schedule={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting} />
      )}
    </div>
  );
};

export default RouteSchedules;