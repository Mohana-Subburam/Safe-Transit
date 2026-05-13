import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllInspections, createInspection,
  updateInspection, deleteInspection,
  getAllVehicles, getAllComplianceOfficers,
} from "../../services/adminServices";

import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/inspectionRecords.css";

// ── Rating display ─────────────────────────────────────
const RatingDisplay = ({ rating }) => {
  if (!rating) return <span>—</span>;
  const max = 5;
  const getClass = (r) => {
    if (r >= 4) return "filled-high";
    if (r >= 3) return "filled-mid";
    return "filled-low";
  };
  const cls = getClass(rating);
  return (
    <div className="rating-bar">
      <div className="rating-dots">
        {[...Array(max)].map((_, i) => (
          <div key={i}
            className={`rating-dot${i < rating ? ` ${cls}` : ""}`} />
        ))}
      </div>
      <span className="rating-num">{rating}/{max}</span>
    </div>
  );
};

// ── Badge ─────────────────────────────────────────────
const Badge = ({ status }) => {
  if (!status) return <span className="badge badge-insp-pending">—</span>;
  const classMap = {
    SCHEDULED:   "badge badge-insp-scheduled",
    IN_PROGRESS: "badge badge-insp-inprogress",
    COMPLETED:   "badge badge-insp-completed",
    CANCELLED:   "badge badge-insp-cancelled",
  };
  return (
    <span className={classMap[status] || "badge badge-insp-pending"}>
      {status.replace("_", " ")}
    </span>
  );
};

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

// ── Field ─────────────────────────────────────────────
const Field = ({ label, name, value, onChange, type = "text", required, placeholder }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <input type={type} name={name} value={value}
      onChange={onChange} autoComplete="off"
      placeholder={placeholder || ""} />
  </div>
);

// ── Constants ─────────────────────────────────────────
const EMPTY_FORM = {
  vehicleId:       "",
  officerId:       "",
  performedAt:     "",
  conditionRating: "",
  findings:        "",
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
const Modal = ({ mode, inspection, onClose, onSave, saving, error,
  vehicles, officers }) => {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
  if (mode === "edit" && inspection) {
    setForm({
      performedAt:     inspection.performedAt
        ? inspection.performedAt.split("T")[0]  // ← strip time if present
        : "",
      conditionRating: inspection.conditionRating || "",
      findings:        inspection.findings        || "",
      status:          inspection.status          || "",
    });
  } else { setForm(EMPTY_FORM); }
}, [mode, inspection]);

  const handleChange = e =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = () => {
  if (mode === "create") {
    onSave({
      body: {
        vehicleId:       form.vehicleId ? Number(form.vehicleId) : null,
        performedAt:     form.performedAt, // date input already sends YYYY-MM-DD
        conditionRating: form.conditionRating ? Number(form.conditionRating) : null,
        findings:        form.findings.trim(),
      },
      officerId: form.officerId ? Number(form.officerId) : null,
    });
  } else {
    onSave({
      // ── FIX: convert date if needed ──
      performedAt:     form.performedAt ? form.performedAt : null,
      conditionRating: form.conditionRating ? Number(form.conditionRating) : null,
      findings:        form.findings.trim() || null,
      status:          form.status || null,
    });
  }
};
  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">
              {mode === "create" ? "Add Inspection Record" : "Edit Inspection Record"}
            </div>
            <div className="modal-subtitle">
              {mode === "create"
                ? "Record a new vehicle inspection"
                : "Update inspection record"}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {error && <div className="modal-error">{error}</div>}
          <div className="form-grid">

            {mode === "create" && (
              <SelectField label="Vehicle" name="vehicleId"
                value={form.vehicleId} onChange={handleChange} required
                options={vehicles.map(v => ({
                  value: v.vehicleId,
                  label: `${v.regNumber} — ${v.model}`,
                }))} />
            )}

            {mode === "create" && (
              <SelectField label="Compliance Officer" name="officerId"
                value={form.officerId} onChange={handleChange} required
                options={officers.map(o => ({
                  value: o.officerId,
                  label: o.name,
                }))} />
            )}

            <Field label="Inspection date" name="performedAt"
              value={form.performedAt} onChange={handleChange}
              type="date" required />

            {/* Both create and update: max 5 */}
            <Field label="Condition rating (1–5)" name="conditionRating"
              value={form.conditionRating} onChange={handleChange}
              type="number" placeholder="1 to 5" required />

            <div className="form-field full">
              <label>Findings <span className="req">*</span></label>
              <textarea
                name="findings" value={form.findings}
                onChange={handleChange} rows={3}
                placeholder="Describe inspection findings..."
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
const DeleteModal = ({ inspection, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete Inspection Record</div>
        <div className="delete-message">
          Are you sure you want to delete inspection record{" "}
          <strong>#{inspection?.inspectionId}</strong>?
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
const InspectionRecords = () => {
  const { user } = useAuth();
  const [collapsed,   setCollapsed]   = useState(false);
  const [inspections, setInspections] = useState([]);
  const [vehicles,    setVehicles]    = useState([]);
  const [officers,    setOfficers]    = useState([]);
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

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [inspRes, vehRes, offRes] = await Promise.allSettled([
        getAllInspections(),
        getAllVehicles(),
        getAllComplianceOfficers(),
      ]);
      setInspections(inspRes.status === "fulfilled"
        ? inspRes.value.data?.data || inspRes.value.data || [] : []);
      setVehicles(vehRes.status === "fulfilled"
        ? vehRes.value.data?.data || vehRes.value.data || [] : []);
      setOfficers(offRes.status === "fulfilled"
        ? offRes.value.data?.data || offRes.value.data || [] : []);
    } catch {
      setToast({ msg: "Failed to load inspection records", type: "error" });
      setTimeout(() => setToast(null), 3000);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const filtered = inspections.filter(i => {
    const q = search.toLowerCase();
    const matchSearch =
      i.vehicleRegNumber?.toLowerCase().includes(q) ||
      i.officerName?.toLowerCase().includes(q) ||
      i.findings?.toLowerCase().includes(q);
    return matchSearch && (filter === "ALL" || i.status === filter);
  });

  const handleCreate = async ({ body, officerId }) => {
    setSaving(true); setModalErr("");
    try {
      await createInspection(officerId, body);
      showToast("Inspection record created successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to create inspection record");
    } finally { setSaving(false); }
  };

  const handleUpdate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await updateInspection(selected.inspectionId, form);
      showToast("Inspection record updated successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to update inspection record");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteInspection(selected.inspectionId);
      showToast("Inspection record deleted successfully");
      setShowDel(false); fetchAll();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete inspection record", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };

  return (
    <div className="app-shell">
      <Sidebar role={user?.role} collapsed={collapsed}
        setCollapsed={setCollapsed} />

      <div className="app-main">
        <Navbar title="Inspection Records" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Inspection Records</div>
              <div className="page-subtitle">
                {inspections.length} total · {inspections.filter(i => i.status === "COMPLETED").length} completed
              </div>
            </div>
            <button className="btn-add"
              onClick={() => { setSelected(null); setModalErr(""); setModal("create"); }}>
              + Add Inspection
            </button>
          </div>

          <div className="search-bar">
            <input className="search-input" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by vehicle, officer or findings..." />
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
              <div className="loading-state">Loading inspection records...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <div className="empty-title">No inspection records found</div>
                <div className="empty-sub">
                  {search ? "Try a different search term" : "Click '+ Add Inspection' to get started"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Vehicle", "Officer", "Date",
                        "Rating", "Findings", "Status", "Actions"].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(i => (
                      <tr key={i.inspectionId}>
                        <td>
                          <div className="cell-avatar">
                            <div className="inspection-icon">🔍</div>
                            <div>
                              <div className="cell-primary">
                                {i.vehicleRegNumber || `Vehicle #${i.vehicleId}`}
                              </div>
                              <div className="cell-secondary">#{i.inspectionId}</div>
                            </div>
                          </div>
                        </td>
                        {/* officer field — try both common names */}
                            <td>{i.inspectorName || "—"}</td>
                        <td>
                          {/* fixed: was i.conditionRating = 5 (assignment bug) */}
                          <RatingDisplay rating={i.conditionRating} />
                        </td>
                        <td>
                          <div className="findings-text" title={i.findings}>
                            {i.findings || "—"}
                          </div>
                        </td>
                        <td><Badge status={i.status} /></td>
                        <td>
                          <div className="action-btns">
                            <button className="btn-edit"
                              onClick={() => {
                                setSelected(i);
                                setModalErr("");
                                setModal("edit");
                              }}>Edit</button>
                            <button className="btn-delete"
                              onClick={() => {
                                setSelected(i);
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
              Showing {filtered.length} of {inspections.length} records
            </div>
          )}

        </div>
      </div>

      {(modal === "create" || modal === "edit") && (
        <Modal mode={modal} inspection={selected}
          onClose={() => setModal(null)}
          onSave={modal === "create" ? handleCreate : handleUpdate}
          saving={saving} error={modalErr}
          vehicles={vehicles} officers={officers} />
      )}

      {showDel && (
        <DeleteModal inspection={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting} />
      )}
    </div>
  );
};

export default InspectionRecords;