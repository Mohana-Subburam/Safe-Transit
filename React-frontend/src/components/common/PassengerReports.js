import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";

import {
  getAllPassengerReports,
  deletePassengerReport,
<<<<<<< HEAD
  updatePassengerReport,
=======
>>>>>>> 434461f (Trip Log)
} from "../../services/adminServices";
import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/passengerReports.css";

// ── Badge ─────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  if (!status) return <span className="badge badge-report-pending">—</span>;
  const classMap = {
    ACTIVE:               "badge badge-active",
    INACTIVE:             "badge badge-inactive",
    SUSPENDED:            "badge badge-suspended",
    PENDING_VERIFICATION: "badge badge-report-pending",
    DELETED:              "badge badge-report-deleted",
    SUBMITTED:            "badge badge-report-submitted",
    VERIFIED:             "badge badge-report-reviewed",
  };
  return (
    <span className={classMap[status] || "badge badge-report-pending"}>
      {status.replace("_", " ")}
    </span>
  );
};

// ── Delete Modal ──────────────────────────────────────
const DeleteModal = ({ report, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete Report</div>
        <div className="delete-message">
          Are you sure you want to delete report{" "}
          <strong>#{report?.reportId}</strong>?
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

// ── View Modal ────────────────────────────────────────
const ViewModal = ({ report, onClose }) => (
  <div className="modal-overlay">
    <div className="modal">
      <div className="modal-header">
        <div>
          <div className="modal-title">Report #{report?.reportId}</div>
          <div className="modal-subtitle">
            Passenger #{report?.passengerId} · Schedule #{report?.scheduleId || "—"}
          </div>
        </div>
        <button className="modal-close" onClick={onClose}>×</button>
      </div>
      <div className="modal-body">
        <div className="form-grid">
          <div className="form-field">
            <label>Report ID</label>
            <input readOnly value={report?.reportId || "—"} />
          </div>
          <div className="form-field">
            <label>Passenger ID</label>
            <input readOnly value={report?.passengerId || "—"} />
          </div>
          <div className="form-field">
            <label>Category</label>
            <input readOnly value={report?.category || "—"} />
          </div>
          <div className="form-field">
            <label>Status</label>
            <input readOnly value={report?.status || "—"} />
          </div>
          <div className="form-field">
            <label>Schedule ID</label>
            <input readOnly value={report?.scheduleId || "—"} />
          </div>
          <div className="form-field">
            <label>Created At</label>
            <input readOnly value={report?.createdAt
              ? new Date(report.createdAt).toLocaleString() : "—"} />
          </div>
          <div className="form-field full">
            <label>Description</label>
            <textarea readOnly rows={4} value={report?.description || "—"}
              style={{ resize: "none" }} />
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn-save" onClick={onClose}>Close</button>
      </div>
    </div>
  </div>
);

<<<<<<< HEAD
// ── Update Status Modal (Operations Manager only) ─────
const STATUS_OPTIONS = [
  "SUBMITTED",
  "PENDING_VERIFICATION",
  "VERIFIED",
  "DELETED",
];

const UpdateStatusModal = ({ report, onClose, onSave, saving }) => {
  const [status, setStatus] = useState(report?.status || "");

  return (
    <div className="modal-overlay">
      <div className="modal modal-sm">
        <div className="modal-header">
          <div>
            <div className="modal-title">Update Report Status</div>
            <div className="modal-subtitle">Report #{report?.reportId}</div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <div className="form-field">
            <label>Status <span className="req">*</span></label>
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Select status…</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>{s.replace(/_/g, " ")}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button
            className="btn-save"
            onClick={() => onSave({ status })}
            disabled={saving || !status}
          >
            {saving ? "Saving..." : "Update Status"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Main Page ─────────────────────────────────────────
const STATUS_FILTERS = ["ALL", "SUBMITTED", "PENDING_VERIFICATION",
  "VERIFIED", "DELETED", "ACTIVE", "INACTIVE", "SUSPENDED"];

const PassengerReports = () => {
  const { user } = useAuth();
  const isOpsManager = user?.role === "OPERATIONS_MANAGER";

  const [collapsed,        setCollapsed]        = useState(false);
  const [reports,          setReports]          = useState([]);
  const [loading,          setLoading]          = useState(true);
  const [search,           setSearch]           = useState("");
  const [filter,           setFilter]           = useState("ALL");
  const [selected,         setSelected]         = useState(null);
  const [showView,         setShowView]         = useState(false);
  const [showDel,          setShowDel]          = useState(false);
  const [showStatusUpdate, setShowStatusUpdate] = useState(false);
  const [deleting,         setDeleting]         = useState(false);
  const [saving,           setSaving]           = useState(false);
  const [toast,            setToast]            = useState(null);
=======
// ── Main Page ─────────────────────────────────────────
const STATUS_FILTERS = ["ALL", "ACTIVE", "INACTIVE", "SUSPENDED",
  "PENDING_VERIFICATION", "DELETED", "SUBMITTED", "VERIFIED"];

const PassengerReports = () => {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [reports,   setReports]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState("");
  const [filter,    setFilter]    = useState("ALL");
  const [selected,  setSelected]  = useState(null);
  const [showView,  setShowView]  = useState(false);
  const [showDel,   setShowDel]   = useState(false);
  const [deleting,  setDeleting]  = useState(false);
  const [toast,     setToast]     = useState(null);
>>>>>>> 434461f (Trip Log)

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
<<<<<<< HEAD
=======
      // ✅ GET /passenger-reports/passengerReport-getAll
>>>>>>> 434461f (Trip Log)
      const res = await getAllPassengerReports();
      setReports(res.data?.data || res.data || []);
    } catch {
      showToast("Failed to load passenger reports", "error");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  const filtered = reports.filter(r => {
    const q = search.toLowerCase();
    const matchSearch =
      r.description?.toLowerCase().includes(q) ||
<<<<<<< HEAD
      r.category?.toLowerCase().includes(q)    ||
      String(r.passengerId)?.includes(search)  ||
=======
      r.category?.toLowerCase().includes(q) ||
      String(r.passengerId)?.includes(search) ||
>>>>>>> 434461f (Trip Log)
      String(r.reportId)?.includes(search);
    return matchSearch && (filter === "ALL" || r.status === filter);
  });

  const handleDelete = async () => {
    setDeleting(true);
    try {
<<<<<<< HEAD
=======
      // ✅ DELETE /passenger-reports/report-delete-{reportId}
>>>>>>> 434461f (Trip Log)
      await deletePassengerReport(selected.reportId);
      showToast("Report deleted successfully");
      setShowDel(false);
      fetchReports();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete report", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };

<<<<<<< HEAD
  const handleUpdateStatus = async (formData) => {
    setSaving(true);
    try {
      // passengerId may come as passengerId or passenger.passengerId from backend
      const pid = selected.passengerId || selected.passenger?.passengerId;
      await updatePassengerReport(pid, selected.reportId, formData);
      showToast("Status updated successfully");
      setShowStatusUpdate(false);
      fetchReports();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to update status", "error");
    } finally { setSaving(false); }
  };

  return (
    <div className="app-shell">
      <Sidebar role={user?.role} collapsed={collapsed}
=======
  return (
    <div className="app-shell">
      <Sidebar active="/admin/passenger-reports" collapsed={collapsed}
>>>>>>> 434461f (Trip Log)
        setCollapsed={setCollapsed} />

      <div className="app-main">
        <Navbar title="Passenger Reports" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Passenger Reports</div>
              <div className="page-subtitle">
                {reports.length} total reports submitted by passengers
              </div>
            </div>
          </div>

          <div className="search-bar">
            <input className="search-input" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by description, category or passenger ID..." />
            <div className="filter-pills">
              {STATUS_FILTERS.map(f => (
                <button key={f}
                  className={`filter-pill${filter === f ? " active" : ""}`}
                  onClick={() => setFilter(f)}>
<<<<<<< HEAD
                  {f.replace(/_/g, " ")}
=======
                  {f}
>>>>>>> 434461f (Trip Log)
                </button>
              ))}
            </div>
          </div>

          <div className="table-card">
            {loading ? (
              <div className="loading-state">Loading passenger reports...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <div className="empty-title">No reports found</div>
                <div className="empty-sub">
<<<<<<< HEAD
                  {search ? "Try a different search term" : "No passenger reports submitted yet"}
=======
                  {search
                    ? "Try a different search term"
                    : "No passenger reports submitted yet"}
>>>>>>> 434461f (Trip Log)
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Report", "Passenger", "Category",
                        "Description", "Schedule", "Status",
                        "Date", "Actions"].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(r => (
                      <tr key={r.reportId}>
                        <td>
                          <div className="cell-avatar">
                            <div className="report-icon">📋</div>
                            <div className="cell-primary">#{r.reportId}</div>
                          </div>
                        </td>
                        <td>Passenger #{r.passengerId}</td>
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
<<<<<<< HEAD
                            {isOpsManager ? (
                              <button
                                className="btn-edit"
                                style={{ background: "#0891b2", color: "#fff" }}
                                onClick={() => { setSelected(r); setShowStatusUpdate(true); }}
                              >
                                Update Status
                              </button>
                            ) : (
                              <>
                                <button className="btn-edit"
                                  onClick={() => { setSelected(r); setShowView(true); }}>
                                  View
                                </button>
                                <button className="btn-delete"
                                  onClick={() => { setSelected(r); setShowDel(true); }}>
                                  Delete
                                </button>
                              </>
                            )}
=======
                            <button className="btn-edit"
                              onClick={() => { setSelected(r); setShowView(true); }}>
                              View
                            </button>
                            <button className="btn-delete"
                              onClick={() => { setSelected(r); setShowDel(true); }}>
                              Delete
                            </button>
>>>>>>> 434461f (Trip Log)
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

<<<<<<< HEAD
      {showStatusUpdate && selected && (
        <UpdateStatusModal
          report={selected}
          onClose={() => setShowStatusUpdate(false)}
          onSave={handleUpdateStatus}
          saving={saving}
        />
      )}

=======
>>>>>>> 434461f (Trip Log)
      {showDel && (
        <DeleteModal report={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting} />
      )}
    </div>
  );
};

export default PassengerReports;