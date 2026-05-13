// src/pages/PassengerMyReports.js
import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getMyReports,
  createReport,
  updateReport,
  deleteMyReport,
  getPassengerProfile,
} from "../../services/passengerServices";
import PassengerSidebar from "../../components/common/PassengerSidebar";
import Navbar            from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/dashboard.css";
import "../../assets/styles/passengerDashboard.css";

// ── Badge — same logic as admin's PassengerReports page ──────────
const StatusBadge = ({ status }) => {
  if (!status) return <span className="badge badge-report-pending">—</span>;
  const classMap = {
    SUBMITTED:            "badge badge-report-submitted",
    PENDING_VERIFICATION: "badge badge-report-pending",
    VERIFIED:             "badge badge-report-reviewed",
    DELETED:              "badge badge-report-deleted",
    ACTIVE:               "badge badge-active",
    INACTIVE:             "badge badge-inactive",
  };
  return (
    <span className={classMap[status] || "badge badge-report-pending"}>
      {status.replace(/_/g, " ")}
    </span>
  );
};

// ── Delete modal (identical pattern to admin pages) ───────────────
const DeleteModal = ({ report, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete Report</div>
        <div className="delete-message">
          Are you sure you want to delete report{" "}
          <strong>#{report?.reportId}</strong>?{" "}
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

// ── View modal ────────────────────────────────────────────────────
const ViewModal = ({ report, onClose }) => {
  const photoUrl = report?.photoPath
    ? `http://localhost:9090/passenger-reports/photo?path=${encodeURIComponent(report.photoPath)}`
    : null;

  return (
  <div className="modal-overlay">
    <div className="modal">
      <div className="modal-header">
        <div>
          <div className="modal-title">Report #{report?.reportId}</div>
          <div className="modal-subtitle">
            Schedule #{report?.scheduleId || "—"} · Filed on{" "}
            {report?.createdAt
              ? new Date(report.createdAt).toLocaleDateString()
              : "—"}
          </div>
        </div>
        <button className="modal-close" onClick={onClose}>×</button>
      </div>
      <div className="modal-body">
        <div className="form-grid">
          <div className="form-field">
            <label>Category</label>
            <input readOnly value={report?.category || "—"} />
          </div>
          <div className="form-field">
            <label>Status</label>
            <input readOnly value={(report?.status || "—").replace(/_/g, " ")} />
          </div>
          <div className="form-field">
            <label>Schedule ID</label>
            <input readOnly value={report?.scheduleId || "—"} />
          </div>
          <div className="form-field">
            <label>Submitted On</label>
            <input
              readOnly
              value={
                report?.createdAt
                  ? new Date(report.createdAt).toLocaleString()
                  : "—"
              }
            />
          </div>
          <div className="form-field full">
            <label>Description</label>
            <textarea
              readOnly rows={4}
              value={report?.description || "—"}
              style={{ resize: "none" }}
            />
          </div>
          <div className="form-field full">
            <label>Attached Photo</label>
            {photoUrl ? (
              <div className="photo-view-wrap">
                <img
                  src={photoUrl}
                  alt="Report attachment"
                  className="photo-view-img"
                  onError={(e) => {
                    e.target.style.display = "none";
                    e.target.nextSibling.style.display = "block";
                  }}
                />
                <div className="photo-path-display" style={{ display: "none" }}>
                  📁 {report.photoPath}
                </div>
              </div>
            ) : (
              <div className="photo-empty">No photo attached</div>
            )}
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn-save" onClick={onClose}>Close</button>
      </div>
    </div>
  </div>
  );
};

// ── New-report modal ──────────────────────────────────────────────
const CATEGORIES = [
  "Delay", "Overcrowding", "Unsafe Driving",
  "Vehicle Condition", "Staff Behavior", "Route Issue", "Other",
];

const NewReportModal = ({ onClose, onSubmit, submitting }) => {
  const [form,       setForm]      = useState({ description: "", category: "", scheduleId: "" });
  const [errors,     setErrors]    = useState({});
  const [photoFile,  setPhotoFile] = useState(null);
  const [previewUrl, setPreviewUrl]= useState(null);

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const removePhoto = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPhotoFile(null);
    setPreviewUrl(null);
  };

  const validate = () => {
    const e = {};
    if (!form.category)
      e.category = "Please select a category";
    if (!form.scheduleId || isNaN(Number(form.scheduleId)) || Number(form.scheduleId) <= 0)
      e.scheduleId = "Please enter a valid Schedule ID from your ticket";
    if (!form.description || form.description.trim().length < 5)
      e.description = "Description must be at least 5 characters";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSubmit({ ...form, scheduleId: Number(form.scheduleId) }, photoFile);
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">File a New Report</div>
            <div className="modal-subtitle">
              Describe your issue and we'll review it shortly
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="form-grid">

            {/* Category */}
            <div className="form-field">
              <label>
                Category <span className="req">*</span>
              </label>
              <select
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                className={errors.category ? "has-error" : ""}
              >
                <option value="">Select category…</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.category && (
                <div className="field-error">{errors.category}</div>
              )}
            </div>

            {/* Schedule ID — entered manually from the printed ticket */}
            <div className="form-field">
              <label>
                Schedule ID <span className="req">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={form.scheduleId}
                onChange={(e) => set("scheduleId", e.target.value)}
                placeholder="Enter the Schedule ID from your ticket"
                className={errors.scheduleId ? "has-error" : ""}
              />
              {errors.scheduleId && (
                <div className="field-error">{errors.scheduleId}</div>
              )}
            </div>

            {/* Description */}
            <div className="form-field full">
              <label>
                Description <span className="req">*</span>
              </label>
              <textarea
                rows={4}
                value={form.description}
                placeholder="Describe the issue in detail (min 5 characters)…"
                onChange={(e) => set("description", e.target.value)}
                className={errors.description ? "has-error" : ""}
                style={{ resize: "vertical" }}
              />
              {errors.description && (
                <div className="field-error">{errors.description}</div>
              )}
            </div>

            {/* Photo upload with preview */}
            <div className="form-field full">
              <label>Photo <span className="optional">(optional)</span></label>
              {!previewUrl ? (
                <label htmlFor="new-report-photo" className="photo-upload-trigger">
                  <input
                    type="file" accept="image/*" id="new-report-photo"
                    style={{ display: "none" }}
                    onChange={handlePhoto}
                  />
                  <div className="photo-upload-trigger-inner">
                    <span className="photo-upload-trigger-icon">🖼️</span>
                    <div className="photo-upload-trigger-text">
                      <span className="photo-upload-trigger-main">Upload Photo</span>
                      <span className="photo-upload-trigger-sub">JPG, PNG, WEBP · Max 10MB</span>
                    </div>
                    <span className="photo-upload-trigger-btn">Browse</span>
                  </div>
                </label>
              ) : (
                <div className="photo-preview-card">
                  <img src={previewUrl} alt="preview" className="photo-preview-img" />
                  <div className="photo-preview-info">
                    <div className="photo-preview-name">📎 {photoFile?.name}</div>
                    <button className="photo-remove-btn" onClick={removePhoto}>✕ Remove</button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className="btn-save"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? "Submitting…" : "Submit Report"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Edit modal ────────────────────────────────────────────────────
const EditModal = ({ report, onClose, onSubmit, submitting }) => {
  const [form, setForm]      = useState({
    description: report?.description || "",
    category:    report?.category    || "",
    scheduleId:  report?.scheduleId  ? String(report.scheduleId) : "",
  });
  const [errors,     setErrors]    = useState({});
  const [photoFile,  setPhotoFile] = useState(null);
  const [previewUrl, setPreviewUrl]= useState(null);

  const existingPhotoUrl = null; // photo viewing from local path not supported in browser

  const set = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handlePhoto = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const removePhoto = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPhotoFile(null);
    setPreviewUrl(null);
  };

  const validate = () => {
    const e = {};
    if (!form.category)
      e.category = "Please select a category";
    if (!form.scheduleId || isNaN(Number(form.scheduleId)) || Number(form.scheduleId) <= 0)
      e.scheduleId = "Please enter a valid Schedule ID";
    if (!form.description || form.description.trim().length < 5)
      e.description = "Description must be at least 5 characters";
    return e;
  };

  const handleSubmit = () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    onSubmit({ ...form, scheduleId: Number(form.scheduleId) }, photoFile);
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">Edit Report #{report?.reportId}</div>
            <div className="modal-subtitle">Update your report details</div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="form-grid">

            <div className="form-field">
              <label>Category <span className="req">*</span></label>
              <select
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                className={errors.category ? "has-error" : ""}
              >
                <option value="">Select category…</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.category && <div className="field-error">{errors.category}</div>}
            </div>

            <div className="form-field">
              <label>Schedule ID <span className="req">*</span></label>
              <input
                type="number" min="1"
                value={form.scheduleId}
                onChange={(e) => set("scheduleId", e.target.value)}
                placeholder="Enter Schedule ID from your ticket"
                className={errors.scheduleId ? "has-error" : ""}
              />
              {errors.scheduleId && <div className="field-error">{errors.scheduleId}</div>}
            </div>

            <div className="form-field full">
              <label>Description <span className="req">*</span></label>
              <textarea
                rows={4}
                value={form.description}
                placeholder="Describe the issue in detail…"
                onChange={(e) => set("description", e.target.value)}
                className={errors.description ? "has-error" : ""}
                style={{ resize: "vertical" }}
              />
              {errors.description && <div className="field-error">{errors.description}</div>}
            </div>

            {/* Photo — shows existing photo, or preview of new one */}
            <div className="form-field full">
              <label>Photo <span className="optional">(leave empty to keep existing)</span></label>
              {previewUrl ? (
                <div className="photo-preview-card">
                  <img src={previewUrl} alt="new preview" className="photo-preview-img" />
                  <div className="photo-preview-info">
                    <div className="photo-preview-name">📎 {photoFile?.name}</div>
                    <button className="photo-remove-btn" onClick={removePhoto}>✕ Remove</button>
                  </div>
                </div>
              ) : existingPhotoUrl ? (
                <div className="photo-preview-card">
                  <img src={existingPhotoUrl} alt="existing" className="photo-preview-img"
                    onError={(e) => { e.target.style.display = "none"; }} />
                  <div className="photo-preview-info">
                    <div className="photo-preview-name" style={{ fontSize: "11px", color: "var(--color-text-secondary)" }}>
                      Current photo
                    </div>
                    <label htmlFor="edit-report-photo" style={{ cursor: "pointer", fontSize: "12px", color: "#0891b2" }}>
                      📷 Replace photo
                    </label>
                    <input type="file" accept="image/*" id="edit-report-photo"
                      style={{ display: "none" }} onChange={handlePhoto} />
                  </div>
                </div>
              ) : (
                <label htmlFor="edit-report-photo" className="photo-upload-trigger">
                  <input type="file" accept="image/*" id="edit-report-photo"
                    style={{ display: "none" }} onChange={handlePhoto} />
                  <div className="photo-upload-trigger-inner">
                    <span className="photo-upload-trigger-icon">🖼️</span>
                    <div className="photo-upload-trigger-text">
                      <span className="photo-upload-trigger-main">Upload Photo</span>
                      <span className="photo-upload-trigger-sub">JPG, PNG, WEBP · Max 10MB</span>
                    </div>
                    <span className="photo-upload-trigger-btn">Browse</span>
                  </div>
                </label>
              )}
            </div>

          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main page ─────────────────────────────────────────────────────
const STATUS_FILTERS = ["ALL", "SUBMITTED", "PENDING_VERIFICATION", "VERIFIED"];

const PassengerMyReports = () => {
  const { user }                        = useAuth();
  const [collapsed,    setCollapsed]    = useState(false);
  const [passengerId,  setPassengerId]  = useState(null); // real ID from Passenger table
  const [reports,      setReports]      = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState("");
  const [filter,       setFilter]       = useState("ALL");
  const [selected,     setSelected]     = useState(null);
  const [showView,     setShowView]     = useState(false);
  const [showDel,      setShowDel]      = useState(false);
  const [showNew,      setShowNew]      = useState(false);
  const [showEdit,     setShowEdit]     = useState(false);
  const [deleting,     setDeleting]     = useState(false);
  const [submitting,   setSubmitting]   = useState(false);
  const [editing,      setEditing]      = useState(false);
  const [toast,        setToast]        = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── Step 1: resolve the real passengerId from Passenger table via email ──
  useEffect(() => {
    getPassengerProfile()
      .then((res) => {
        const all = res.data?.data ?? res.data ?? [];
        const me  = all.find((p) => p.email === user?.email);
        if (me?.passengerId) setPassengerId(me.passengerId);
      })
      .catch(() => showToast("Could not load your profile", "error"));
  }, [user?.email]);

  // ── Step 2: fetch reports once we have the real passengerId ──
  const fetchReports = useCallback(async (pid) => {
    if (!pid) return;
    setLoading(true);
    try {
      const res = await getMyReports(pid);
      setReports(res.data?.data ?? res.data ?? []);
    } catch {
      setToast({ msg: "Failed to load your reports", type: "error" });
      setTimeout(() => setToast(null), 3000);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchReports(passengerId); }, [passengerId, fetchReports]);

  // ── Filter + search ──
  const filtered = reports.filter((r) => {
    const q           = search.toLowerCase();
    const matchSearch =
      r.description?.toLowerCase().includes(q) ||
      r.category?.toLowerCase().includes(q)    ||
      String(r.reportId ?? "").includes(search);
    return matchSearch && (filter === "ALL" || r.status === filter);
  });

  // ── Handlers ──
  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteMyReport(selected.reportId);
      showToast("Report deleted successfully");
      setShowDel(false);
      fetchReports(passengerId);
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete report", "error");
      setShowDel(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmitReport = async (formData, photoFile) => {
    setSubmitting(true);
    try {
      await createReport(passengerId, formData, user?.email, photoFile);
      showToast("Report submitted successfully!");
      setShowNew(false);
      fetchReports(passengerId);
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to submit report", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditReport = async (formData, photoFile) => {
    setEditing(true);
    try {
      await updateReport(passengerId, selected.reportId, formData, user?.email, photoFile);
      showToast("Report updated successfully!");
      setShowEdit(false);
      fetchReports(passengerId);
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to update report", "error");
    } finally {
      setEditing(false);
    }
  };

  return (
    <div className="app-shell">
      <PassengerSidebar
        active="/passenger/my-reports"
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div className="app-main">
        <Navbar title="My Reports" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          {/* Page header */}
          <div className="page-header">
            <div>
              <div className="page-title">My Reports</div>
              <div className="page-subtitle">
                {reports.length} total reports submitted
              </div>
            </div>
            <button className="btn-primary" onClick={() => setShowNew(true)}>
              + New Report
            </button>
          </div>

          {/* Search + filter pills */}
          <div className="search-bar">
            <input
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by description, category or report ID…"
            />
            <div className="filter-pills">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f}
                  className={`filter-pill${filter === f ? " active" : ""}`}
                  onClick={() => setFilter(f)}
                >
                  {f.replace(/_/g, " ")}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="table-card">
            {loading ? (
              <div className="loading-state">Loading your reports…</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <div className="empty-title">No reports found</div>
                <div className="empty-sub">
                  {search
                    ? "Try a different search term"
                    : "Click '+ New Report' to file your first report"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Report", "Category", "Description", "Schedule", "Status", "Date", "Actions"].map(
                        (h) => <th key={h}>{h}</th>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((r) => (
                      <tr key={r.reportId}>
                        <td>
                          <div className="cell-avatar">
                            <div className="report-icon">📋</div>
                            <div className="cell-primary">#{r.reportId}</div>
                          </div>
                        </td>
                        <td>
                          <span className="category-badge">
                            {r.category || "—"}
                          </span>
                        </td>
                        <td>
                          <div className="report-description" title={r.description}>
                            {r.description || "—"}
                          </div>
                        </td>
                        <td>{r.scheduleId ? `#${r.scheduleId}` : "—"}</td>
                        <td><StatusBadge status={r.status} /></td>
                        <td>
                          {r.createdAt
                            ? new Date(r.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td>
                          <div className="action-btns">
                            <button
                              className="btn-edit"
                              onClick={() => { setSelected(r); setShowView(true); }}
                            >
                              View
                            </button>
                            <button
                              className="btn-edit"
                              style={{ background: "#0891b2", color: "#fff" }}
                              onClick={() => { setSelected(r); setShowEdit(true); }}
                            >
                              Edit
                            </button>
                            <button
                              className="btn-delete"
                              onClick={() => { setSelected(r); setShowDel(true); }}
                            >
                              Delete
                            </button>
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
              Showing {filtered.length} of {reports.length} reports
            </div>
          )}

        </div>
      </div>

      {showView && selected && (
        <ViewModal report={selected} onClose={() => setShowView(false)} />
      )}
      {showEdit && selected && (
        <EditModal
          report={selected}
          onClose={() => setShowEdit(false)}
          onSubmit={handleEditReport}
          submitting={editing}
        />
      )}
      {showDel && (
        <DeleteModal
          report={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting}
        />
      )}
      {showNew && (
        <NewReportModal
          onClose={() => setShowNew(false)}
          onSubmit={handleSubmitReport}
          submitting={submitting}
        />
      )}
    </div>
  );
};

export default PassengerMyReports;