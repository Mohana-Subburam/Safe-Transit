import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllVehicles, createVehicle, updateVehicle, deleteVehicle,
} from "../../services/adminServices";

import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/vehicles.css";
const Badge = ({ status }) => {
  const classMap = {
    ACTIVE:         "badge badge-vehicle-active",
    IN_MAINTENANCE: "badge badge-vehicle-maintenance",
    RETIRED:        "badge badge-vehicle-retired",
  };
  return (
<span className={classMap[status] || "badge badge-vehicle-retired"}>
      {status?.replace("_", " ")}
</span>
  );
};
const Field = ({ label, name, value, onChange, type = "text", required, readOnly }) => (
<div className="form-field">
<label>{label}{required && <span className="req"> *</span>}</label>
<input type={type} name={name} value={value} onChange={onChange}
      readOnly={readOnly} autoComplete="off" />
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
const EMPTY = {
  regNumber: "", capacity: "", model: "",
  manufacturer: "", yearOfManufacture: "", fuelType: "", status: "",
};
const FUEL_OPTIONS = [
  { value: "DIESEL",   label: "Diesel" },
  { value: "PETROL",   label: "Petrol" },
  { value: "ELECTRIC", label: "Electric" },
  { value: "HYBRID",   label: "Hybrid" },
  { value: "CNG",      label: "CNG" },
];
const STATUS_OPTIONS = [
  { value: "ACTIVE",         label: "Active" },
  { value: "IN_MAINTENANCE", label: "In Maintenance" },
  { value: "RETIRED",        label: "Retired" },
];
const STATUS_FILTERS = ["ALL", "ACTIVE", "IN_MAINTENANCE", "RETIRED"];
const Modal = ({ mode, vehicle, onClose, onSave, saving, error }) => {
  const [form, setForm] = useState(EMPTY);
  useEffect(() => {
    if (mode === "edit" && vehicle) {
      setForm({
        regNumber: vehicle.regNumber || "", capacity: vehicle.capacity || "",
        model: vehicle.model || "", manufacturer: vehicle.manufacturer || "",
        yearOfManufacture: vehicle.yearOfManufacture || "",
        fuelType: vehicle.fuelType || "", status: vehicle.status || "",
      });
    } else { setForm(EMPTY); }
  }, [mode, vehicle]);
  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  return (
<div className="modal-overlay">
<div className="modal">
<div className="modal-header">
<div>
<div className="modal-title">{mode === "create" ? "Add New Vehicle" : "Edit Vehicle"}</div>
<div className="modal-subtitle">
              {mode === "create" ? "Fill in the details to register a new vehicle" : "Update vehicle information"}
</div>
</div>
<button className="modal-close" onClick={onClose}>×</button>
</div>
<div className="modal-body">
          {error && <div className="modal-error">{error}</div>}
<div className="form-grid">
<Field label="Registration number" name="regNumber" value={form.regNumber}
              onChange={handleChange} required readOnly={mode === "edit"} />
<Field label="Capacity (seats)" name="capacity" type="number"
              value={form.capacity} onChange={handleChange} required />
<Field label="Model"        name="model"        value={form.model}        onChange={handleChange} required />
<Field label="Manufacturer" name="manufacturer" value={form.manufacturer} onChange={handleChange} required />
<Field label="Year of manufacture" name="yearOfManufacture"
              value={form.yearOfManufacture} onChange={handleChange} />
<SelectField label="Fuel type" name="fuelType" value={form.fuelType}
              onChange={handleChange} options={FUEL_OPTIONS} />
            {mode === "edit" && (
<SelectField label="Status" name="status" value={form.status}
                onChange={handleChange} options={STATUS_OPTIONS} />
            )}
</div>
</div>
<div className="modal-footer">
<button className="btn-cancel" onClick={onClose}>Cancel</button>
<button className="btn-save" onClick={() => onSave(form)} disabled={saving}>
            {saving ? "Saving..." : mode === "create" ? "Add Vehicle" : "Save Changes"}
</button>
</div>
</div>
</div>
  );
};
const DeleteModal = ({ vehicle, onClose, onConfirm, deleting }) => (
<div className="modal-overlay">
<div className="modal modal-sm">
<div className="modal-body">
<div className="delete-icon">🗑️</div>
<div className="delete-title">Delete Vehicle</div>
<div className="delete-message">
          Are you sure you want to delete <strong>{vehicle?.regNumber}</strong>?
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
const Vehicles = () => {
  const { user, logout } = useAuth();
  const isDispatcher = user?.role === "DISPATCHER";
  const isReadOnly   = user?.role === "OPERATIONS_MANAGER" || user?.role === "COMPLIANCE_OFFICER";
  const [collapsed, setCollapsed] = useState(false);
  const [vehicles,  setVehicles]  = useState([]);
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
  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllVehicles();
      setVehicles(res.data?.data || []);
    } catch { showToast("Failed to load vehicles", "error"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { fetchVehicles(); }, [fetchVehicles]);
  const filtered = vehicles.filter(v => {
    const q = search.toLowerCase();
    const matchSearch =
      v.regNumber?.toLowerCase().includes(q) || v.model?.toLowerCase().includes(q) ||
      v.manufacturer?.toLowerCase().includes(q) || v.fuelType?.toLowerCase().includes(q);
    return matchSearch && (filter === "ALL" || v.status === filter);
  });
  const handleCreate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await createVehicle(form);
      showToast("Vehicle added successfully");
      setModal(null); fetchVehicles();
    } catch (e) { setModalErr(e.response?.data?.message || "Failed to add vehicle"); }
    finally { setSaving(false); }
  };
  const handleUpdate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await updateVehicle(selected.vehicleId, form);
      showToast("Vehicle updated successfully");
      setModal(null); fetchVehicles();
    } catch (e) { setModalErr(e.response?.data?.message || "Failed to update vehicle"); }
    finally { setSaving(false); }
  };
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteVehicle(selected.vehicleId);
      showToast("Vehicle deleted successfully");
      setShowDel(false); fetchVehicles();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete vehicle", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };
  const handleLogout = () => { logout(); window.location.href = "/login"; };
  return (
<div className="app-shell">
<Sidebar active={isDispatcher ? "/dispatcher/vehicles" : "/admin/vehicles"} collapsed={collapsed} setCollapsed={setCollapsed} role={user?.role} />
<div className="app-main">
<Navbar title="Vehicles" subtitle="Manage all vehicles" user={user} onLogout={handleLogout} />
<div className="app-content">
          {toast && (
<div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
</div>
          )}
<div className="page-header">
<div>
<div className="page-title">Vehicles</div>
<div className="page-subtitle">
                {vehicles.length} total · {vehicles.filter(v => v.status === "ACTIVE").length} active
</div>
</div>
            {!isDispatcher && !isReadOnly && (
<button className="btn-add"
                onClick={() => { setSelected(null); setModalErr(""); setModal("create"); }}>
                + Add Vehicle
</button>
            )}
</div>
<div className="search-bar">
<input className="search-input" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by reg number, model, manufacturer or fuel type..." />
<div className="filter-pills">
              {STATUS_FILTERS.map(f => (
<button key={f} className={`filter-pill${filter === f ? " active" : ""}`}
                  onClick={() => setFilter(f)}>{f.replace("_", " ")}</button>
              ))}
</div>
</div>
<div className="table-card">
            {loading ? (
<div className="loading-state">Loading vehicles...</div>
            ) : filtered.length === 0 ? (
<div className="empty-state">
<div className="empty-icon">🚗</div>
<div className="empty-title">No vehicles found</div>
<div className="empty-sub">
                  {search ? "Try a different search term" : "Click '+ Add Vehicle' to get started"}
</div>
</div>
            ) : (
<div className="table-wrap">
<table>
<thead>
<tr>
                      {["Vehicle","Capacity","Manufacturer","Year","Fuel Type","Status",
                        ...(!isDispatcher && !isReadOnly ? ["Actions"] : [])].map(h => (
<th key={h}>{h}</th>
                      ))}
</tr>
</thead>
<tbody>
                    {filtered.map(v => (
<tr key={v.vehicleId}>
<td>
<div className="cell-avatar">
<div className="vehicle-icon">🚗</div>
<div>
<div className="reg-number">{v.regNumber}</div>
<div className="cell-secondary">{v.model}</div>
</div>
</div>
</td>
<td className="capacity-text">{v.capacity ? `${v.capacity} seats` : "—"}</td>
<td>{v.manufacturer || "—"}</td>
<td>{v.yearOfManufacture || "—"}</td>
<td><span className="fuel-badge">{v.fuelType || "—"}</span></td>
<td><Badge status={v.status} /></td>
                        {!isDispatcher && !isReadOnly ? (
<td>
<div className="action-btns">
<button className="btn-edit"
                                  onClick={() => { setSelected(v); setModalErr(""); setModal("edit"); }}>Edit</button>
<button className="btn-delete"
                                  onClick={() => { setSelected(v); setShowDel(true); }}>Delete</button>
</div>
</td>
                        ) : null}
</tr>
                    ))}
</tbody>
</table>
</div>
            )}
</div>
          {!loading && filtered.length > 0 && (
<div className="result-count">Showing {filtered.length} of {vehicles.length} vehicles</div>
          )}
</div>
</div>
      {(modal === "create" || modal === "edit") && (
<Modal mode={modal} vehicle={selected} onClose={() => setModal(null)}
          onSave={modal === "create" ? handleCreate : handleUpdate}
          saving={saving} error={modalErr} />
      )}
      {showDel && (
<DeleteModal vehicle={selected} onClose={() => setShowDel(false)}
          onConfirm={handleDelete} deleting={deleting} />
      )}
</div>
  );
};
export default Vehicles;