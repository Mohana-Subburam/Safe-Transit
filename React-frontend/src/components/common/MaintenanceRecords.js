import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllMaintenanceRecords, createMaintenanceRecord,
  updateMaintenanceRecord, deleteMaintenanceRecord,
  getAllVehicles, getAllFleetManagers,
} from "../../services/adminServices";
 
import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/maintenanceRecords.css";
 
// ── Badge ─────────────────────────────────────────────
const Badge = ({ status }) => {
  if (!status) return <span className="badge badge-maint-scheduled">—</span>;
  const classMap = {
    SCHEDULED:   "badge badge-maint-scheduled",
    IN_PROGRESS: "badge badge-maint-inprogress",
    COMPLETED:   "badge badge-maint-completed",
    CANCELLED:   "badge badge-maint-cancelled",
  };
  return (
<span className={classMap[status] || "badge badge-maint-scheduled"}>
      {status.replace("_", " ")}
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
  vehicleId:       "",
  fleetManager:    "",
  taskDescription: "",
  performedBy:     "",
  performedAt:     "",
  cost:            "",
  status:          "",
};
 
const STATUS_OPTIONS = [
  { value: "SCHEDULED",   label: "Scheduled" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED",   label: "Completed" },
  { value: "CANCELLED",   label: "Cancelled" },
];
 
const STATUS_FILTERS = ["ALL", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
 
// ── Modal ─────────────────────────────────────────────
const Modal = ({ mode, record, onClose, onSave, saving, error, vehicles, managers }) => {
  const [form, setForm] = useState(EMPTY_FORM);
 
  useEffect(() => {
    if (mode === "edit" && record) {
      setForm({
        vehicleId:       record.vehicleId       || "",
        fleetManager:    record.fleetManger     || "", // typo in backend: "fleetManger"
        taskDescription: record.taskDescription || "",
        performedBy:     record.performedBy     || "",
        // ✅ date input needs YYYY-MM-DD format only
        performedAt:     record.performedAt
          ? record.performedAt.split("T")[0]
          : "",
        cost:            record.cost            || "",
        status:          record.status          || "",
      });
    } else { setForm(EMPTY_FORM); }
  }, [mode, record]);
 
  const handleChange = e =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
 
  const handleSubmit = () => {
    if (mode === "create") {
      onSave({
        vehicleId:       form.vehicleId    ? Number(form.vehicleId)    : null,
        fleetManager:    form.fleetManager ? Number(form.fleetManager) : null,
        taskDescription: form.taskDescription.trim(),
        performedBy:     form.performedBy.trim(),
        // ✅ send YYYY-MM-DD directly — backend accepts date string
        performedAt:     form.performedAt,
        cost:            form.cost         ? Number(form.cost)         : null,
      });
    } else {
      onSave({
        vehicleId:       form.vehicleId    ? Number(form.vehicleId)    : null,
        fleetManager:    form.fleetManager ? Number(form.fleetManager) : null,
        taskDescription: form.taskDescription.trim() || null,
        performedBy:     form.performedBy.trim()     || null,
        // ✅ already YYYY-MM-DD from date input
        performedAt:     form.performedAt  || null,
        cost:            form.cost         ? Number(form.cost)         : null,
        status:          form.status       || null,
      });
    }
  };
 
  return (
<div className="modal-overlay">
<div className="modal">
<div className="modal-header">
<div>
<div className="modal-title">
              {mode === "create" ? "Add Maintenance Record" : "Edit Maintenance Record"}
</div>
<div className="modal-subtitle">
              {mode === "create"
                ? "Record a new vehicle maintenance"
                : "Update maintenance record"}
</div>
</div>
<button className="modal-close" onClick={onClose}>×</button>
</div>
 
        <div className="modal-body">
          {error && <div className="modal-error">{error}</div>}
<div className="form-grid">
 
            <SelectField label="Vehicle" name="vehicleId"
              value={form.vehicleId} onChange={handleChange} required
              options={vehicles.map(v => ({
                value: v.vehicleId,
                label: `${v.regNumber} — ${v.model}`,
              }))} />
 
            <SelectField label="Fleet Manager" name="fleetManager"
              value={form.fleetManager} onChange={handleChange} required
              options={managers.map(m => ({
                value: m.fleetManagerId,
                label: m.name,
              }))} />
 
            <Field label="Performed by" name="performedBy"
              value={form.performedBy} onChange={handleChange}
              required placeholder="e.g. John Mechanic" />
 
            {/* ✅ Changed from datetime-local to date — backend accepts YYYY-MM-DD */}
<Field label="Performed at" name="performedAt"
              value={form.performedAt} onChange={handleChange}
              type="date" required />
 
            <Field label="Cost (₹)" name="cost"
              value={form.cost} onChange={handleChange}
              type="number" required placeholder="e.g. 5000" />
 
            <div className="form-field full">
<label>Task description <span className="req">*</span></label>
<textarea
                name="taskDescription" value={form.taskDescription}
                onChange={handleChange} rows={3}
                placeholder="Describe the maintenance task (min 5 chars)..."
                style={{ resize: "vertical" }}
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
            {saving ? "Saving..." : mode === "create" ? "Create Record" : "Save Changes"}
</button>
</div>
</div>
</div>
  );
};
 
// ── Delete Modal ──────────────────────────────────────
const DeleteModal = ({ record, onClose, onConfirm, deleting }) => (
<div className="modal-overlay">
<div className="modal modal-sm">
<div className="modal-body">
<div className="delete-icon">🗑️</div>
<div className="delete-title">Delete Maintenance Record</div>
<div className="delete-message">
          Are you sure you want to delete maintenance record{" "}
<strong>#{record?.maintId}</strong>?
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
const MaintenanceRecords = () => {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [records,   setRecords]   = useState([]);
  const [vehicles,  setVehicles]  = useState([]);
  const [managers,  setManagers]  = useState([]);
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
 
  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, vehRes, mgrRes] = await Promise.allSettled([
        getAllMaintenanceRecords(),
        getAllVehicles(),
        getAllFleetManagers(),
      ]);
      setRecords(recRes.status === "fulfilled"
        ? recRes.value.data?.data || recRes.value.data || [] : []);
      setVehicles(vehRes.status === "fulfilled"
        ? vehRes.value.data?.data || vehRes.value.data || [] : []);
      setManagers(mgrRes.status === "fulfilled"
        ? mgrRes.value.data?.data || mgrRes.value.data || [] : []);
    } catch {
      setToast({ msg: "Failed to load maintenance records", type: "error" });
      setTimeout(() => setToast(null), 3000);
    } finally { setLoading(false); }
  }, []);
 
  useEffect(() => { fetchAll(); }, [fetchAll]);
 
  const filtered = records.filter(r => {
    const q = search.toLowerCase();
    const matchSearch =
      r.vehicleRegNumber?.toLowerCase().includes(q) ||
      r.taskDescription?.toLowerCase().includes(q)  ||
      r.performedBy?.toLowerCase().includes(q);
    return matchSearch && (filter === "ALL" || r.status === filter);
  });
 
  const handleCreate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await createMaintenanceRecord(form);
      showToast("Maintenance record created successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to create maintenance record");
    } finally { setSaving(false); }
  };
 
  const handleUpdate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await updateMaintenanceRecord(selected.maintId, form);
      showToast("Maintenance record updated successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to update maintenance record");
    } finally { setSaving(false); }
  };
 
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteMaintenanceRecord(selected.maintId);
      showToast("Maintenance record deleted successfully");
      setShowDel(false); fetchAll();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete maintenance record", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };
 
  return (
<div className="app-shell">
<Sidebar role={user?.role} collapsed={collapsed} 
        setCollapsed={setCollapsed} />
 
      <div className="app-main">
<Navbar title="Maintenance Records" />
 
        <div className="app-content">
 
          {toast && (
<div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
</div>
          )}
 
          <div className="page-header">
<div>
<div className="page-title">Maintenance Records</div>
<div className="page-subtitle">
                {records.length} total · {records.filter(r => r.status === "COMPLETED").length} completed
</div>
</div>
<button className="btn-add"
              onClick={() => { setSelected(null); setModalErr(""); setModal("create"); }}>
              + Add Record
</button>
</div>
 
          <div className="search-bar">
<input className="search-input" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by vehicle, task or performed by..." />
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
<div className="loading-state">Loading maintenance records...</div>
            ) : filtered.length === 0 ? (
<div className="empty-state">
<div className="empty-icon">📝</div>
<div className="empty-title">No maintenance records found</div>
<div className="empty-sub">
                  {search ? "Try a different search term" : "Click '+ Add Record' to get started"}
</div>
</div>
            ) : (
<div className="table-wrap">
<table>
<thead>
<tr>
                      {["Vehicle", "Fleet Manager", "Task", "Performed By",
                        "Date", "Cost", "Status", "Actions"].map(h => (
<th key={h}>{h}</th>
                      ))}
</tr>
</thead>
<tbody>
                    {filtered.map(r => (
<tr key={r.maintId}>
<td>
<div className="cell-avatar">
<div className="maint-icon">📝</div>
<div>
<div className="cell-primary">
                                {r.vehicleRegNumber || `Vehicle #${r.vehicleId}`}
</div>
<div className="cell-secondary">#{r.maintId}</div>
</div>
</div>
</td>
                        {/* backend typo: "fleetManger" not "fleetManager" */}
<td>{r.fleetManger || "—"}</td>
<td>
<div className="task-description" title={r.taskDescription}>
                            {r.taskDescription || "—"}
</div>
</td>
<td>{r.performedBy || "—"}</td>
<td>
                          {r.performedAt
                            ? new Date(r.performedAt).toLocaleDateString()
                            : "—"}
</td>
<td>
<span className="cost-text">
                            {r.cost != null ? `₹${r.cost.toLocaleString()}` : "—"}
</span>
</td>
<td><Badge status={r.status} /></td>
<td>
<div className="action-btns">
<button className="btn-edit"
                              onClick={() => {
                                setSelected(r);
                                setModalErr("");
                                setModal("edit");
                              }}>Edit</button>
<button className="btn-delete"
                              onClick={() => {
                                setSelected(r);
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
              Showing {filtered.length} of {records.length} records
</div>
          )}
 
        </div>
</div>
 
      {(modal === "create" || modal === "edit") && (
<Modal mode={modal} record={selected}
          onClose={() => setModal(null)}
          onSave={modal === "create" ? handleCreate : handleUpdate}
          saving={saving} error={modalErr}
          vehicles={vehicles} managers={managers} />
      )}
 
      {showDel && (
<DeleteModal record={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting} />
      )}
</div>
  );
};
 
export default MaintenanceRecords;