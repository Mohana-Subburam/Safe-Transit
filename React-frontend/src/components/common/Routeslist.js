import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllRoutes, createRoute, updateRoute, deleteRoute,
} from "../../services/adminServices";


import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/routes.css";

// ── Badge ─────────────────────────────────────────────
const Badge = ({ status }) => {
  if (!status) return <span className="badge badge-route-inactive">—</span>;
  const classMap = {
    ACTIVE:    "badge badge-route-active",
<<<<<<< HEAD
    INACTIVE:  "badge badge-route-inactive",
    SUSPENDED: "badge badge-route-suspended",
=======
    INACTIVE:  "badge badge-route-inactive"
>>>>>>> 434461f (Trip Log)
  };
  return <span className={classMap[status] || "badge badge-route-inactive"}>{status}</span>;
};

// ── Field ─────────────────────────────────────────────
const Field = ({ label, name, value, onChange, type = "text", required, placeholder }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <input type={type} name={name} value={value}
      onChange={onChange} autoComplete="off"
      placeholder={placeholder || ""} />
  </div>
);

// ── Select ────────────────────────────────────────────
const SelectField = ({ label, name, value, onChange, options }) => (
  <div className="form-field">
    <label>{label}</label>
    <select name={name} value={value} onChange={onChange}>
      <option value="">Select</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

// ── Constants ─────────────────────────────────────────
const EMPTY_FORM = {
  routeName:   "",
  routeStops:  "",
  distanceKm:  "",
  status:      "",
};

const STATUS_OPTIONS = [
  { value: "ACTIVE",    label: "Active" },
  { value: "INACTIVE",  label: "Inactive" },
<<<<<<< HEAD
  { value: "SUSPENDED", label: "Suspended" },
];

const STATUS_FILTERS = ["ALL", "ACTIVE", "INACTIVE", "SUSPENDED"];
=======
  
];

const STATUS_FILTERS = ["ALL", "ACTIVE", "INACTIVE"];
>>>>>>> 434461f (Trip Log)

// ── Modal ─────────────────────────────────────────────
const Modal = ({ mode, route, onClose, onSave, saving, error }) => {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (mode === "edit" && route) {
      setForm({
        routeName:  route.routeName   || "",
        routeStops: Array.isArray(route.routeStops)
          ? route.routeStops.join(", ")
          : route.routeStops || "",
        distanceKm: route.distanceKm  || "",
        status:     route.routeStatus || "",  // ← backend field is routeStatus
      });
    } else { setForm(EMPTY_FORM); }
  }, [mode, route]);

  const handleChange = e =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = () => {
    const stopsArray = form.routeStops
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    if (mode === "create") {
      // CreateRouteRequest: routeName, routeStops (List), distanceKm (int)
      onSave({
        routeName:  form.routeName.trim(),
        routeStops: stopsArray,
        distanceKm: form.distanceKm ? Number(form.distanceKm) : 0,
      });
    } else {
      // UpdateRouteRequest: routeName, routeStops (List), distanceKm (int), status (RouteStatus enum)
      onSave({
        routeName:  form.routeName.trim(),
        routeStops: stopsArray,
        distanceKm: form.distanceKm ? Number(form.distanceKm) : 0,
        status:     form.status || null,
      });
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">
              {mode === "create" ? "Add New Route" : "Edit Route"}
            </div>
            <div className="modal-subtitle">
              {mode === "create"
                ? "Fill in the details to create a new route"
                : "Update route information"}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {error && <div className="modal-error">{error}</div>}
          <div className="form-grid">

            <Field label="Route name" name="routeName"
              value={form.routeName} onChange={handleChange}
              required placeholder="e.g. City Center Express" />

            <Field label="Distance (km) — max 30" name="distanceKm"
              value={form.distanceKm} onChange={handleChange}
              type="number" required placeholder="e.g. 15" />

            <div className="form-field full">
              <label>
                Route stops <span className="req">*</span>
                <span className="route-stops-hint"> (min 2, comma-separated)</span>
              </label>
              <input
                type="text" name="routeStops"
                value={form.routeStops} onChange={handleChange}
                autoComplete="off"
                placeholder="e.g. Central Station, Park Road, Airport Terminal"
              />
            </div>

            {mode === "edit" && (
              <SelectField label="Status" name="status"
                value={form.status} onChange={handleChange}
                options={STATUS_OPTIONS} />
            )}

          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSubmit} disabled={saving}>
            {saving ? "Saving..." : mode === "create" ? "Create Route" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Delete Modal ──────────────────────────────────────
const DeleteModal = ({ route, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete Route</div>
        <div className="delete-message">
          Are you sure you want to delete <strong>{route?.routeName}</strong>?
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
const RoutesList = () => {
  const { user } = useAuth();
  const isDispatcher = user?.role === "DISPATCHER";
  const isReadOnly   = user?.role === "OPERATIONS_MANAGER" || user?.role === "DRIVER" || user?.role === "PASSENGER";
  const [collapsed, setCollapsed] = useState(false);
  const [routes,    setRoutes]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState("");
  const [filter,    setFilter]    = useState("ALL");
  const [modal,     setModal]     = useState(null);
  const [selected,  setSelected]  = useState(null);
  const [saving,    setSaving]    = useState(false);
  const [deleting,  setDeleting]  = useState(false);
  const [showDel,   setShowDel]   = useState(false);
  const [modalErr,  setModalErr]  = useState("");
  const [toast,     setToast]     = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchRoutes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllRoutes();
      setRoutes(res.data || []);
    } catch {
      setToast({ msg: "Failed to load routes", type: "error" });
      setTimeout(() => setToast(null), 3000);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchRoutes(); }, [fetchRoutes]);

  const filtered = routes.filter(r => {
    const q = search.toLowerCase();
    const matchSearch =
      r.routeName?.toLowerCase().includes(q) ||
      r.routeStops?.some?.(s => s.toLowerCase().includes(q));
    // ← use routeStatus not status
    return matchSearch && (filter === "ALL" || r.routeStatus === filter);
  });

  const handleCreate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await createRoute(form);
      showToast("Route created successfully");
      setModal(null); fetchRoutes();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to create route");
    } finally { setSaving(false); }
  };

  const handleUpdate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await updateRoute(selected.routeId, form);
      showToast("Route updated successfully");
      setModal(null); fetchRoutes();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to update route");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteRoute(selected.routeId);
      showToast("Route deleted successfully");
      setShowDel(false); fetchRoutes();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete route", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };

  return (
    <div className="app-shell">
      <Sidebar active={isDispatcher ? "/dispatcher/routes" : "/admin/routes"} collapsed={collapsed}
        setCollapsed={setCollapsed} role={user?.role} />

      <div className="app-main">
        <Navbar title="Routes" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Routes</div>
              <div className="page-subtitle">
                {routes.length} total · {routes.filter(r => r.routeStatus === "ACTIVE").length} active
              </div>
            </div>
            {!isReadOnly && (
              <button className="btn-add"
                onClick={() => { setSelected(null); setModalErr(""); setModal("create"); }}>
                + Add Route
              </button>
            )}
          </div>

          <div className="search-bar">
            <input className="search-input" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by route name or stops..." />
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
              <div className="loading-state">Loading routes...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🗺️</div>
                <div className="empty-title">No routes found</div>
                <div className="empty-sub">
                  {search ? "Try a different search term" : "Click '+ Add Route' to get started"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Route Name", "Stops", "Distance", "Status",
                        ...(!isReadOnly ? ["Actions"] : [])].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(r => (
                      <tr key={r.routeId}>
                        <td>
                          <div className="cell-avatar">
                            <div className="route-icon">🗺️</div>
                            <div className="route-name">{r.routeName}</div>
                          </div>
                        </td>
                        <td>
                          <div className="route-stops-list">
                            {Array.isArray(r.routeStops)
                              ? r.routeStops.join(" → ")
                              : r.routeStops || "—"}
                          </div>
                        </td>
                        <td>{r.distanceKm ? `${r.distanceKm} km` : "—"}</td>
                        {/* ← use routeStatus */}
                        <td><Badge status={r.routeStatus} /></td>
                        {!isReadOnly && (
                          <td>
                            <div className="action-btns">
                              <button className="btn-edit"
                                onClick={() => {
                                  setSelected(r);
                                  setModalErr("");
                                  setModal("edit");
                                }}>Edit</button>
                              {!isDispatcher && (
                                <button className="btn-delete"
                                onClick={() => {
                                  setSelected(r);
                                  setShowDel(true);
                                }}>Delete</button>
                              )}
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
              Showing {filtered.length} of {routes.length} routes
            </div>
          )}

        </div>
      </div>

      {(modal === "create" || modal === "edit") && (
        <Modal mode={modal} route={selected}
          onClose={() => setModal(null)}
          onSave={modal === "create" ? handleCreate : handleUpdate}
          saving={saving} error={modalErr} />
      )}

      {showDel && (
        <DeleteModal route={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting} />
      )}
    </div>
  );
};

export default RoutesList;