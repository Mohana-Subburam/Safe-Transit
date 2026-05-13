import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllMaintenancePlans, createMaintenancePlan,
  updateMaintenancePlan, deleteMaintenancePlan,
  getOverduePlans, getAllVehicles, getAllFleetManagers,
} from "../../services/adminServices";

import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/maintenancePlans.css";

// ── Badge ─────────────────────────────────────────────
const Badge = ({ status }) => {
  if (!status) return <span className="badge badge-plan-active">—</span>;
  const classMap = {
    ACTIVE:    "badge badge-plan-active",
    PAUSED:    "badge badge-plan-paused",
    COMPLETED: "badge badge-plan-completed",
  };
  return (
    <span className={classMap[status] || "badge badge-plan-active"}>
      {status}
    </span>
  );
};
// ── Due date cell ─────────────────────────────────────
const DueDate = ({ date }) => {
  if (!date) return <span>—</span>;
  const isOverdue = new Date(date) < new Date();
  return (
    <span className={isOverdue ? "due-date-overdue" : "due-date-ok"}>
      {isOverdue ? "⚠️ " : ""}{date}
    </span>
  );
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
  vehicleId:      "",
  fleetManagerId: "",
  frequencyDays:  "",
  nextDueDate:    "",
  status:         "",
};

const STATUS_OPTIONS = [
  { value: "ACTIVE",    label: "Active" },
  { value: "PAUSED",    label: "Paused" },
  { value: "COMPLETED", label: "Completed" },
];

const STATUS_FILTERS = ["ALL", "ACTIVE", "PAUSED", "COMPLETED"];


// ── Modal ─────────────────────────────────────────────
const Modal = ({ mode, plan, onClose, onSave, saving, error, vehicles, managers }) => {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (mode === "edit" && plan) {
      setForm({
        vehicleId:      plan.vehicleId      || "",
        fleetManagerId: plan.fleetManager || "",
        frequencyDays:  plan.frequencyDays  || "",
        nextDueDate:    plan.nextDueDate    || "",
        status:         plan.status         || "",
      });
    } else { setForm(EMPTY_FORM); }
  }, [mode, plan]);

  const handleChange = e =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = () => {
    if (mode === "create") {
      // CreateMaintenancePlanRequest: vehicleId, fleetManagerId, frequencyDays, nextDueDate (String yyyy-MM-dd)
      onSave({
        vehicleId:      form.vehicleId      ? Number(form.vehicleId)      : null,
        fleetManagerId: form.fleetManagerId ? Number(form.fleetManagerId) : null,
        frequencyDays:  form.frequencyDays  ? Number(form.frequencyDays)  : null,
        nextDueDate:    form.nextDueDate,
      });
    } else {
      // UpdateMaintenancePlanRequest: vehicleId, frequencyDays, nextDueDate (yyyy-MM-dd), status
      onSave({
        vehicleId:     form.vehicleId     ? Number(form.vehicleId)     : null,
        frequencyDays: form.frequencyDays ? Number(form.frequencyDays) : null,
        nextDueDate:   form.nextDueDate   || null,
        status:        form.status        || null,
      });
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">
              {mode === "create" ? "Add Maintenance Plan" : "Edit Maintenance Plan"}
            </div>
            <div className="modal-subtitle">
              {mode === "create"
                ? "Schedule a new vehicle maintenance plan"
                : "Update maintenance plan details"}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {error && <div className="modal-error">{error}</div>}
          <div className="form-grid">

            {/* Vehicle dropdown */}
            <SelectField label="Vehicle" name="vehicleId"
              value={form.vehicleId} onChange={handleChange} required
              options={vehicles.map(v => ({
                value: v.vehicleId,
                label: `${v.regNumber} — ${v.model}`,
              }))} />

            {/* Fleet Manager — only on create */}
            {mode === "create" && (
              <SelectField label="Fleet Manager" name="fleetManagerId"
                value={form.fleetManagerId} onChange={handleChange} required
                options={managers.map(m => ({
                  value: m.fleetManagerId,
                  label: m.name,
                }))} />
            )}

            {/* Frequency */}
            <Field label="Frequency (days)" name="frequencyDays"
              value={form.frequencyDays} onChange={handleChange}
              type="number" required placeholder="e.g. 30" />

            {/* Next due date — must be yyyy-MM-dd */}
            <Field label="Next due date" name="nextDueDate"
              value={form.nextDueDate} onChange={handleChange}
              type="date" required />

            {/* Status — only on edit */}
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
            {saving ? "Saving..." : mode === "create" ? "Create Plan" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Delete Modal ──────────────────────────────────────
const DeleteModal = ({ plan, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete Maintenance Plan</div>
        <div className="delete-message">
          Are you sure you want to delete maintenance plan{" "}
          <strong>#{plan?.planId}</strong>?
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
const MaintenancePlans = () => {
  const { user } = useAuth();
  const [collapsed,  setCollapsed]  = useState(false);
  const [plans,      setPlans]      = useState([]);
  const [vehicles,   setVehicles]   = useState([]);
  const [managers,   setManagers]   = useState([]);
  const [overdue,    setOverdue]    = useState(0);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [filter,     setFilter]     = useState("ALL");
  const [modal,      setModal]      = useState(null);
  const [selected,   setSelected]   = useState(null);
  const [saving,     setSaving]     = useState(false);
  const [deleting,   setDeleting]   = useState(false);
  const [showDel,    setShowDel]    = useState(false);
  const [modalErr,   setModalErr]   = useState("");
  const [toast,      setToast]      = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [planRes, vehRes, mgrRes, overdueRes] = await Promise.allSettled([
        getAllMaintenancePlans(),
        getAllVehicles(),
        getAllFleetManagers(),
        getOverduePlans(),
      ]);
      setPlans(planRes.status === "fulfilled"
        ? planRes.value.data?.data || planRes.value.data || [] : []);
      setVehicles(vehRes.status === "fulfilled"
        ? vehRes.value.data?.data || vehRes.value.data || [] : []);
      setManagers(mgrRes.status === "fulfilled"
        ? mgrRes.value.data?.data || mgrRes.value.data || [] : []);
      const od = overdueRes.status === "fulfilled"
        ? overdueRes.value.data?.data || overdueRes.value.data || [] : [];
      setOverdue(od.length);
    } catch {
      setToast({ msg: "Failed to load maintenance plans", type: "error" });
      setTimeout(() => setToast(null), 3000);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const filtered = plans.filter(p => {
    const q = search.toLowerCase();
    const matchSearch =
      p.vehicleRegNumber?.toLowerCase().includes(q) ||
      p.fleetManagerName?.toLowerCase().includes(q) ||
      p.nextDueDate?.includes(search);
    return matchSearch && (filter === "ALL" || p.status === filter);
  });

  const handleCreate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await createMaintenancePlan(form);
      showToast("Maintenance plan created successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to create maintenance plan");
    } finally { setSaving(false); }
  };

  const handleUpdate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await updateMaintenancePlan(selected.planId, form);
      showToast("Maintenance plan updated successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to update maintenance plan");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteMaintenancePlan(selected.planId);
      showToast("Maintenance plan deleted successfully");
      setShowDel(false); fetchAll();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete maintenance plan", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };

  return (
    <div className="app-shell">
      <Sidebar role={user?.role} collapsed={collapsed}
        setCollapsed={setCollapsed} />

      <div className="app-main">
        <Navbar title="Maintenance Plans" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          {/* Overdue alert */}
          {overdue > 0 && (
            <div className="overdue-alert">
              <span className="overdue-alert-icon">⚠️</span>
              <span>
                {overdue} maintenance plan{overdue > 1 ? "s are" : " is"} overdue —
                check the due dates below.
              </span>
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Maintenance Plans</div>
              <div className="page-subtitle">
                {plans.length} total · {overdue > 0 ? `${overdue} overdue` : "All up to date"}
              </div>
            </div>
            <button className="btn-add"
              onClick={() => { setSelected(null); setModalErr(""); setModal("create"); }}>
              + Add Plan
            </button>
          </div>

          <div className="search-bar">
            <input className="search-input" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by vehicle, manager or due date..." />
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
              <div className="loading-state">Loading maintenance plans...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🛠️</div>
                <div className="empty-title">No maintenance plans found</div>
                <div className="empty-sub">
                  {search ? "Try a different search term" : "Click '+ Add Plan' to get started"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Vehicle", "Fleet Manager", "Frequency",
                        "Next Due Date", "Status", "Actions"].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => (
                      <tr key={p.planId}>
                        <td>
                          <div className="cell-avatar">
                            <div className="plan-icon">🛠️</div>
                            <div>
                              <div className="cell-primary">
                                {p.vehicleRegNumber || `Vehicle #${p.vehicleId}`}
                              </div>
                              <div className="cell-secondary">#{p.planId}</div>
                            </div>
                          </div>
                        </td>
<td>{p.fleetManager || "—"}</td>
                        <td>{p.frequencyDays ? `Every ${p.frequencyDays} days` : "—"}</td>
                        <td><DueDate date={p.nextDueDate} /></td>
                        <td><Badge status={p.status} /></td>
                        <td>
                          <div className="action-btns">
                            <button className="btn-edit"
                              onClick={() => {
                                setSelected(p);
                                setModalErr("");
                                setModal("edit");
                              }}>Edit</button>
                            <button className="btn-delete"
                              onClick={() => {
                                setSelected(p);
                                setShowDel(true);
                              }}>Delete</button>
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
              Showing {filtered.length} of {plans.length} plans
            </div>
          )}

        </div>
      </div>

      {(modal === "create" || modal === "edit") && (
        <Modal mode={modal} plan={selected}
          onClose={() => setModal(null)}
          onSave={modal === "create" ? handleCreate : handleUpdate}
          saving={saving} error={modalErr}
          vehicles={vehicles} managers={managers} />
      )}

      {showDel && (
        <DeleteModal plan={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting} />
      )}
    </div>
  );
};

export default MaintenancePlans;