import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getComplianceInspections,
  getComplianceVehicles,
  getComplianceMaintenancePlans,
  getComplianceMaintenanceRecords,
  createComplianceInspection,
  updateComplianceInspection,
  deleteComplianceInspection,
  getCompliancePassengerReports,
  getComplianceOfficers,
} from "../../services/complianceServices";

import Navbar from "../common/Navbar";
import logo from "../../assets/images/SafeTransitLogo.png";
import "../../assets/styles/layout.css";
import "../../assets/styles/complianceDashboard.css";

// ── Compliance Sidebar Nav ────────────────────────────────
const COMPLIANCE_NAV = [
  { icon: "🏠", label: "My Dashboard", path: "overview" },
  { icon: "🔍", label: "Inspections", path: "inspections" },
  { icon: "🛠️", label: "Maintenance Plans", path: "maint-plans" },
  { icon: "📝", label: "Maintenance Records", path: "maint-recs" },
  { icon: "🚗", label: "Vehicles", path: "vehicles" },
  { icon: "📋", label: "Passenger Reports", path: "reports" },
];

// ── Compliance Sidebar ────────────────────────────────────
const ComplianceSidebar = ({ activeTab, setActiveTab, collapsed, setCollapsed }) => {
  return (
    <div className="sidebar" style={{ width: collapsed ? 64 : 220 }}>
      <div className="sidebar-logo" style={{
        padding: collapsed ? "1.2rem 0" : "1.2rem 1rem",
        justifyContent: collapsed ? "center" : "flex-start",
      }}>
        <img src={logo} alt="SafeTransit logo" className="sidebar-logo-img" />
        {!collapsed && (
          <div>
            <div className="sidebar-logo-name">SafeTransit</div>
            <div className="sidebar-logo-sub">Compliance</div>
          </div>
        )}
      </div>

      <nav className="sidebar-nav">
        {COMPLIANCE_NAV.map(item => (
          <div
            key={item.path}
            className={`sidebar-nav-item${activeTab === item.path ? " active" : ""}`}
            onClick={() => setActiveTab(item.path)}
            title={collapsed ? item.label : ""}
            style={{
              padding: collapsed ? "10px 0" : "10px 1rem",
              justifyContent: collapsed ? "center" : "flex-start",
              cursor: "pointer",
            }}
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            {!collapsed && <span className="sidebar-nav-label">{item.label}</span>}
          </div>
        ))}
      </nav>

      <div
        className="sidebar-collapse-btn"
        onClick={() => setCollapsed(c => !c)}
        style={{ padding: "12px", justifyContent: collapsed ? "center" : "flex-end" }}
      >
        {collapsed ? "→" : "←"}
      </div>
    </div>
  );
};

// ── Rating Display ────────────────────────────────────────
const RatingDisplay = ({ rating }) => {
  if (!rating) return <span>—</span>;
  const max = 5;
  const getClass = (r) => r >= 4 ? "filled-high" : r >= 3 ? "filled-mid" : "filled-low";
  return (
    <div className="rating-bar">
      <div className="rating-dots">
        {[...Array(max)].map((_, i) => (
          <div key={i} className={`rating-dot${i < rating ? ` ${getClass(rating)}` : ""}`} />
        ))}
      </div>
      <span className="rating-num">{rating}/{max}</span>
    </div>
  );
};

// ── Status Badge ──────────────────────────────────────────
const Badge = ({ status, type = "inspection" }) => {
  if (!status) return <span className="badge badge-co-neutral">—</span>;

  const inspectionMap = {
    SCHEDULED: "badge badge-co-scheduled",
    IN_PROGRESS: "badge badge-co-inprogress",
    COMPLETED: "badge badge-co-completed",
    CANCELLED: "badge badge-co-cancelled",
  };
  const maintMap = {
    SCHEDULED: "badge badge-co-scheduled",
    IN_PROGRESS: "badge badge-co-inprogress",
    COMPLETED: "badge badge-co-completed",
    CANCELLED: "badge badge-co-cancelled",
    OVERDUE: "badge badge-co-danger",
  };
  const vehicleMap = {
    ACTIVE: "badge badge-co-completed",
    INACTIVE: "badge badge-co-neutral",
    IN_MAINTENANCE: "badge badge-co-inprogress",
    RETIRED: "badge badge-co-cancelled",
  };
  const reportMap = {
    SUBMITTED: "badge badge-co-scheduled",
    VERIFIED: "badge badge-co-completed",
    PENDING_VERIFICATION: "badge badge-co-inprogress",
    DELETED: "badge badge-co-cancelled",
  };

  const map = type === "vehicle" ? vehicleMap
    : type === "maintenance" ? maintMap
      : type === "report" ? reportMap
        : inspectionMap;

  return (
    <span className={map[status] || "badge badge-co-neutral"}>
      {status.replace(/_/g, " ")}
    </span>
  );
};

// ── Reusable Field ────────────────────────────────────────
const Field = ({ label, name, value, onChange, type = "text", required, placeholder }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <input type={type} name={name} value={value}
      onChange={onChange} autoComplete="off"
      placeholder={placeholder || ""} />
  </div>
);

// ── Reusable Select ───────────────────────────────────────
const SelectField = ({ label, name, value, onChange, options, required }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <select name={name} value={value} onChange={onChange}>
      <option value="">Select</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  </div>
);

// ── Stat Card ─────────────────────────────────────────────
const StatCard = ({ icon, label, value, sub, color }) => (
  <div className="co-stat-card" style={{ "--accent": color }}>
    <div className="co-stat-icon">{icon}</div>
    <div className="co-stat-body">
      <div className="co-stat-value">{value}</div>
      <div className="co-stat-label">{label}</div>
      {sub && <div className="co-stat-sub">{sub}</div>}
    </div>
  </div>
);

// ── Inspection Modal constants (outside component to avoid re-creation) ──
const INSP_EMPTY = { vehicleId: "", officerId: "", performedAt: "", conditionRating: "", findings: "", status: "" };
const INSP_STATUS_OPTIONS = [
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];

// ── Inspection Modal ──────────────────────────────────────
const InspectionModal = ({ mode, inspection, onClose, onSave, saving, error, vehicles, currentOfficerId }) => {
  const [form, setForm] = useState(INSP_EMPTY);

  useEffect(() => {
    if (mode === "edit" && inspection) {
      setForm({
        performedAt: inspection.performedAt ? inspection.performedAt.split("T")[0] : "",
        conditionRating: inspection.conditionRating || "",
        findings: inspection.findings || "",
        status: inspection.status || "",
      });
    } else {
      setForm(INSP_EMPTY);
    }
  }, [mode, inspection]);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = () => {
    if (mode === "create") {
      const payload = {
        vehicleId: form.vehicleId ? Number(form.vehicleId) : null,
        performedAt: form.performedAt,
        conditionRating: form.conditionRating ? Number(form.conditionRating) : null,
        findings: form.findings.trim(),
      };
      onSave({ body: payload });
    } else {
      onSave({
        performedAt: form.performedAt || null,
        conditionRating: form.conditionRating ? Number(form.conditionRating) : null,
        findings: form.findings.trim() || null,
        status: form.status || null,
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
              {mode === "create" ? "Record a new vehicle inspection" : "Update inspection record"}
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
                  label: `${v.regNumber}${v.model ? ` — ${v.model}` : ""}`,
                }))} />
            )}
            <Field label="Inspection Date" name="performedAt"
              value={form.performedAt} onChange={handleChange} type="date" required />
            <Field label="Condition Rating (1–5)" name="conditionRating"
              value={form.conditionRating} onChange={handleChange}
              type="number" placeholder="1 to 5" required />
            <div className="form-field full">
              <label>Findings <span className="req">*</span></label>
              <textarea name="findings" value={form.findings}
                onChange={handleChange} rows={3}
                placeholder="Describe inspection findings..."
                style={{ resize: "vertical" }} />
            </div>
            {mode === "edit" && (
              <SelectField label="Status" name="status"
                value={form.status} onChange={handleChange} options={INSP_STATUS_OPTIONS} />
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

// ── Delete Confirm Modal ──────────────────────────────────
const DeleteModal = ({ title, name, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">{title}</div>
        <div className="delete-message">
          Are you sure you want to delete <strong>{name}</strong>?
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

// ── Passenger Report View Modal ───────────────────────────
const ReportViewModal = ({ report, onClose }) => (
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
        <div className="report-detail-grid">
          <div className="report-detail-item">
            <span className="report-detail-label">Category</span>
            <span className="report-detail-value">{report?.category || "—"}</span>
          </div>
          <div className="report-detail-item">
            <span className="report-detail-label">Status</span>
            <span className="report-detail-value">
              <Badge status={report?.status} type="report" />
            </span>
          </div>
          <div className="report-detail-item">
            <span className="report-detail-label">Submitted At</span>
            <span className="report-detail-value">
              {report?.createdAt ? new Date(report.createdAt).toLocaleString() : "—"}
            </span>
          </div>
          <div className="report-detail-item full">
            <span className="report-detail-label">Message</span>
            <span className="report-detail-value report-detail-message">
              {report?.description || "—"}
            </span>
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <button className="btn-cancel" onClick={onClose}>Close</button>
      </div>
    </div>
  </div>
);

// ── Helper: get vehicle type label ────────────────────────
// Tries multiple field names the API might return.
// Priority: manufacturer+model → model → vehicleType → type
const getVehicleType = (v) => {
  if (v.fuelType) return v.fuelType;     // Spring may camelCase it
  if (v.fuel_type) return v.fuel_type;    // raw DB column name
  if (v.fuelCategory) return v.fuelCategory;
  return "—";
};

// ─────────────────────────────────────────────────────────
// ── MAIN PAGE ─────────────────────────────────────────────
// ─────────────────────────────────────────────────────────
const ComplianceDashboard = () => {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [toast, setToast] = useState(null);

  // Data
  const [inspections, setInspections] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [maintPlans, setMaintPlans] = useState([]);
  const [maintRecords, setMaintRecords] = useState([]);
  const [passengerReps, setPassengerReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myOfficerId, setMyOfficerId] = useState(null);

  // Inspection state
  const [inspSearch, setInspSearch] = useState("");
  const [inspFilter, setInspFilter] = useState("ALL");
  const [inspModal, setInspModal] = useState(null);
  const [selInsp, setSelInsp] = useState(null);
  const [inspSaving, setInspSaving] = useState(false);
  const [inspDeleting, setInspDeleting] = useState(false);
  const [showInspDel, setShowInspDel] = useState(false);
  const [inspErr, setInspErr] = useState("");

  // Vehicle state
  const [vehSearch, setVehSearch] = useState("");
  const [vehFilter, setVehFilter] = useState("ALL");

  // Maintenance plan state
  const [planSearch, setPlanSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("ALL");

  // Maintenance record state
  const [recSearch, setRecSearch] = useState("");
  const [recFilter, setRecFilter] = useState("ALL");

  // Passenger report state
  const [repSearch, setRepSearch] = useState("");
  const [repFilter, setRepFilter] = useState("ALL");
  const [viewReport, setViewReport] = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      // Step 1: resolve the logged-in officer's ID first
      const currentUser = JSON.parse(localStorage.getItem("safetransit_user") || "{}");
      let officerId = null;

      try {
        const officerRes = await getComplianceOfficers();
        const list = officerRes.data?.data || officerRes.data || [];
        const me = list.find(
          o => o.email?.toLowerCase() === currentUser?.email?.toLowerCase()
        );
        if (me?.officerId) officerId = me.officerId;
        else if (me?.officer_id) officerId = me.officer_id;
      } catch { }

      setMyOfficerId(officerId);

      // Step 2: fetch all data in parallel
      // Inspections: use officer-specific endpoint if we have officerId, else empty
      const [inspRes, vehRes, planRes, recRes, repRes] = await Promise.allSettled([
        officerId
          ? getComplianceInspections(officerId)
          : Promise.resolve({ data: { data: [] } }),
        getComplianceVehicles(),
        getComplianceMaintenancePlans(),
        getComplianceMaintenanceRecords(),
        getCompliancePassengerReports(),
      ]);

      const extract = (res) => {
        if (res.status !== "fulfilled") return [];
        const body = res.value.data;
        if (Array.isArray(body)) return body;
        if (Array.isArray(body?.data)) return body.data;
        if (Array.isArray(body?.data?.content)) return body.data.content;
        return [];
      };

      const inspList = extract(inspRes);
      const vehList = extract(vehRes);



      setInspections(inspList);
      setVehicles(vehList);
      setMaintPlans(extract(planRes));
      setMaintRecords(extract(recRes));
      setPassengerReps(extract(repRes));

    } catch {
      showToast("Failed to load dashboard data", "error");
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Inspection CRUD
  const handleInspCreate = async ({ body }) => {
    setInspSaving(true); setInspErr("");
    try {
      if (!myOfficerId) {
        setInspErr("Could not resolve your officer ID. Please refresh and try again.");
        setInspSaving(false);
        return;
      }
      const requestBody = {
        vehicleId: body.vehicleId,
        performedAt: body.performedAt,
        conditionRating: body.conditionRating,
        findings: body.findings,
      };
      await createComplianceInspection(myOfficerId, requestBody);
      showToast("Inspection record created successfully");
      setInspModal(null);
      fetchAll();
    } catch (e) {
      setInspErr(e.response?.data?.message || "Failed to create inspection record");
    } finally { setInspSaving(false); }
  };

  const handleInspUpdate = async (form) => {
    setInspSaving(true); setInspErr("");
    try {
      await updateComplianceInspection(selInsp.inspectionId, form);
      showToast("Inspection record updated");
      setInspModal(null);
      fetchAll();
    } catch (e) {
      setInspErr(e.response?.data?.message || "Failed to update inspection record");
    } finally { setInspSaving(false); }
  };

  const handleInspDelete = async () => {
    setInspDeleting(true);
    try {
      await deleteComplianceInspection(selInsp.inspectionId);
      showToast("Inspection record deleted");
      setShowInspDel(false);
      fetchAll();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete", "error");
      setShowInspDel(false);
    } finally { setInspDeleting(false); }
  };

  // Filtered data
  const filteredInsp = inspections.filter(i => {
    const q = inspSearch.toLowerCase();
    return (
      (i.vehicleRegNumber?.toLowerCase().includes(q) ||
        i.inspectorName?.toLowerCase().includes(q) ||
        i.findings?.toLowerCase().includes(q)) &&
      (inspFilter === "ALL" || i.status === inspFilter)
    );
  });

  // ── FIXED: search now checks all possible type field names ──
  const filteredVeh = vehicles.filter(v => {
    const q = vehSearch.toLowerCase();
    const typeLabel = getVehicleType(v).toLowerCase();
    return (
      (v.regNumber?.toLowerCase().includes(q) || typeLabel.includes(q)) &&
      (vehFilter === "ALL" || v.status === vehFilter)
    );
  });

  const filteredPlans = maintPlans.filter(p => {
    const q = planSearch.toLowerCase();
    return (
      (String(p.vehicleId).includes(q) || p.vehicleRegNumber?.toLowerCase().includes(q)) &&
      (planFilter === "ALL" || p.status === planFilter)
    );
  });

  const filteredRecs = maintRecords.filter(r => {
    const q = recSearch.toLowerCase();
    return (
      (r.vehicleRegNumber?.toLowerCase().includes(q) ||
        r.taskDescription?.toLowerCase().includes(q) ||
        r.performedBy?.toLowerCase().includes(q)) &&
      (recFilter === "ALL" || r.status === recFilter)
    );
  });

  const filteredReps = passengerReps.filter(r => {
  const q = repSearch.toLowerCase();
  return (
    (String(r.passengerId).includes(q) ||
      r.category?.toLowerCase().includes(q) ||
      r.description?.toLowerCase().includes(q)) &&  // ✅ was r.message
    (repFilter === "ALL" || r.status === repFilter)
  );
});

  // Stats
  const stats = {
    inspTotal: inspections.length,
    inspCompleted: inspections.filter(i => i.status === "COMPLETED").length,
    inspInProgress: inspections.filter(i => i.status === "IN_PROGRESS").length,
    vehActive: vehicles.filter(v => v.status === "ACTIVE").length,
    vehMaint: vehicles.filter(v => v.status === "IN_MAINTENANCE").length,
    planOverdue: maintPlans.filter(p => p.status === "OVERDUE").length,
    recCompleted: maintRecords.filter(r => r.status === "COMPLETED").length,
    repPending: passengerReps.filter(r =>
      r.status === "SUBMITTED" || r.status === "PENDING_VERIFICATION").length,
  };

  const TABS = [
    { id: "overview", label: "Overview", icon: "🏠" },
    { id: "inspections", label: "Inspections", icon: "🔍" },
    { id: "vehicles", label: "Vehicles", icon: "🚗" },
    { id: "maint-plans", label: "Maintenance Plans", icon: "🛠️" },
    { id: "maint-recs", label: "Maintenance Records", icon: "📝" },
    { id: "reports", label: "Passenger Reports", icon: "📋" },
  ];

  const INSP_FILTERS = ["ALL", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
  const VEH_FILTERS = ["ALL", "ACTIVE", "INACTIVE", "IN_MAINTENANCE", "RETIRED"];
  const PLAN_FILTERS = ["ALL", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "OVERDUE"];
  const REC_FILTERS = ["ALL", "SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
  const REP_FILTERS = ["ALL", "SUBMITTED", "VERIFIED", "PENDING_VERIFICATION"];

  return (
    <div className="app-shell">
      <ComplianceSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <div className="app-main">
        <Navbar title="Compliance Officer Dashboard" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          {/* Welcome Banner */}
          <div className="co-welcome-banner">
            <div className="co-welcome-left">
              <div className="co-welcome-avatar">
                {user?.name?.charAt(0)?.toUpperCase() || "C"}
              </div>
              <div>
                <div className="co-welcome-title">Welcome back, {user?.name || "Officer"}</div>
                <div className="co-welcome-sub">Compliance Officer · SafeTransit Fleet Management</div>
              </div>
            </div>
            <div className="co-welcome-badge">📋 Compliance Officer</div>
          </div>

          {/* Tab Bar */}
          <div className="co-tabs">
            {TABS.map(tab => (
              <button
                key={tab.id}
                className={`co-tab${activeTab === tab.id ? " active" : ""}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.icon}</span> {tab.label}
              </button>
            ))}
          </div>

          {/* ── OVERVIEW ── */}
          {activeTab === "overview" && (
            <div>
              <div className="co-stat-grid">
                <StatCard icon="🔍" label="Total Inspections" value={stats.inspTotal} sub={`${stats.inspCompleted} completed`} color="#6d28d9" />
                <StatCard icon="⚡" label="In Progress" value={stats.inspInProgress} sub="active inspections" color="#d97706" />
                <StatCard icon="🚗" label="Active Vehicles" value={stats.vehActive} sub={`${stats.vehMaint} in maintenance`} color="#134e4a" />
                <StatCard icon="⚠️" label="Overdue Plans" value={stats.planOverdue} sub="require attention" color="#dc2626" />
                <StatCard icon="✅" label="Maint. Completed" value={stats.recCompleted} sub="maintenance records" color="#16a34a" />
                <StatCard icon="📋" label="Pending Reports" value={stats.repPending} sub="passenger reports" color="#0369a1" />
              </div>

              <div className="co-section-title">Recent Inspections</div>
              <div className="table-card">
                {loading ? (
                  <div className="loading-state">Loading data...</div>
                ) : inspections.length === 0 ? (
                  <div className="empty-state">
                    <div className="empty-icon">🔍</div>
                    <div className="empty-title">No inspection records</div>
                    <div className="empty-sub">Go to Inspections tab to add records</div>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          {["Vehicle", "Officer", "Date", "Rating", "Status"].map(h => (
                            <th key={h}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {inspections.slice(0, 5).map(i => (
                          <tr key={i.inspectionId}>
                            <td>
                              <div className="cell-primary">{i.vehicleRegNumber || `#${i.vehicleId}`}</div>
                              <div className="cell-secondary">#{i.inspectionId}</div>
                            </td>
                            <td>{i.inspectorName || "—"}</td>
                            <td>{i.performedAt ? i.performedAt.split("T")[0] : "—"}</td>
                            <td><RatingDisplay rating={i.conditionRating} /></td>
                            <td><Badge status={i.status} type="inspection" /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── INSPECTIONS ── */}
          {activeTab === "inspections" && (
            <>
              <div className="page-header">
                <div>
                  <div className="page-title">Inspection Records</div>
                  <div className="page-subtitle">{inspections.length} total · {stats.inspCompleted} completed</div>
                </div>
                <button className="btn-add"
                  onClick={() => { setSelInsp(null); setInspErr(""); setInspModal("create"); }}>
                  + Add Inspection
                </button>
              </div>
              <div className="search-bar">
                <input className="search-input" value={inspSearch}
                  onChange={e => setInspSearch(e.target.value)}
                  placeholder="Search by vehicle, officer or findings..." />
                <div className="filter-pills">
                  {INSP_FILTERS.map(f => (
                    <button key={f} className={`filter-pill${inspFilter === f ? " active" : ""}`}
                      onClick={() => setInspFilter(f)}>{f.replace("_", " ")}</button>
                  ))}
                </div>
              </div>
              <div className="table-card">
                {loading ? <div className="loading-state">Loading inspections...</div>
                  : filteredInsp.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">🔍</div>
                      <div className="empty-title">No inspection records found</div>
                      <div className="empty-sub">{inspSearch ? "Try a different search term" : "Click '+ Add Inspection' to get started"}</div>
                    </div>
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead><tr>{["Vehicle", "Officer", "Date", "Rating", "Findings", "Status", "Actions"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                        <tbody>
                          {filteredInsp.map(i => (
                            <tr key={i.inspectionId}>
                              <td>
                                <div className="cell-avatar">
                                  <div className="co-insp-icon">🔍</div>
                                  <div>
                                    <div className="cell-primary">{i.vehicleRegNumber || `#${i.vehicleId}`}</div>
                                    <div className="cell-secondary">#{i.inspectionId}</div>
                                  </div>
                                </div>
                              </td>
                              <td>{i.inspectorName || "—"}</td>
                              <td>{i.performedAt ? i.performedAt.split("T")[0] : "—"}</td>
                              <td><RatingDisplay rating={i.conditionRating} /></td>
                              <td><div className="findings-text" title={i.findings}>{i.findings || "—"}</div></td>
                              <td><Badge status={i.status} type="inspection" /></td>
                              <td>
                                <div className="action-btns">
                                  <button className="btn-edit" onClick={() => { setSelInsp(i); setInspErr(""); setInspModal("edit"); }}>Edit</button>
                                  <button className="btn-delete" onClick={() => { setSelInsp(i); setShowInspDel(true); }}>Delete</button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
              </div>
              {!loading && filteredInsp.length > 0 && (
                <div className="result-count">Showing {filteredInsp.length} of {inspections.length} records</div>
              )}
            </>
          )}

          {/* ── VEHICLES ── */}
          {activeTab === "vehicles" && (
            <>
              <div className="page-header">
                <div>
                  <div className="page-title">Vehicles</div>
                  <div className="page-subtitle">{vehicles.length} total · {stats.vehActive} active · {stats.vehMaint} in maintenance</div>
                </div>
              </div>
              <div className="search-bar">
                <input className="search-input" value={vehSearch}
                  onChange={e => setVehSearch(e.target.value)}
                  placeholder="Search by registration number or type..." />
                <div className="filter-pills">
                  {VEH_FILTERS.map(f => (
                    <button key={f} className={`filter-pill${vehFilter === f ? " active" : ""}`}
                      onClick={() => setVehFilter(f)}>{f.replace("_", " ")}</button>
                  ))}
                </div>
              </div>
              <div className="table-card">
                {loading ? <div className="loading-state">Loading vehicles...</div>
                  : filteredVeh.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">🚗</div>
                      <div className="empty-title">No vehicles found</div>
                      <div className="empty-sub">Try a different search term</div>
                    </div>
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead><tr>{["Vehicle", "Type", "Capacity", "Status"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                        <tbody>
                          {filteredVeh.map(v => (
                            <tr key={v.vehicleId}>
                              <td>
                                <div className="cell-avatar">
                                  <div className="avatar-square">🚌</div>
                                  <div>
                                    <div className="cell-primary">{v.regNumber}</div>
                                    <div className="cell-secondary">#{v.vehicleId}</div>
                                  </div>
                                </div>
                              </td>
                              {/* ── FIXED: uses getVehicleType() helper instead of v.type ── */}
                              <td>{getVehicleType(v)}</td>
                              <td>{v.capacity || "—"}</td>
                              <td><Badge status={v.status} type="vehicle" /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
              </div>
              {!loading && filteredVeh.length > 0 && (
                <div className="result-count">Showing {filteredVeh.length} of {vehicles.length} vehicles</div>
              )}
            </>
          )}

          {/* ── MAINTENANCE PLANS ── */}
          {activeTab === "maint-plans" && (
            <>
              <div className="page-header">
                <div>
                  <div className="page-title">Maintenance Plans</div>
                  <div className="page-subtitle">{maintPlans.length} total · {stats.planOverdue} overdue</div>
                </div>
              </div>
              <div className="search-bar">
                <input className="search-input" value={planSearch}
                  onChange={e => setPlanSearch(e.target.value)}
                  placeholder="Search by vehicle..." />
                <div className="filter-pills">
                  {PLAN_FILTERS.map(f => (
                    <button key={f} className={`filter-pill${planFilter === f ? " active" : ""}`}
                      onClick={() => setPlanFilter(f)}>{f}</button>
                  ))}
                </div>
              </div>
              <div className="table-card">
                {loading ? <div className="loading-state">Loading maintenance plans...</div>
                  : filteredPlans.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">🛠️</div>
                      <div className="empty-title">No maintenance plans found</div>
                      <div className="empty-sub">Try a different filter</div>
                    </div>
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead><tr>{["Vehicle", "Frequency", "Next Due Date", "Status"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                        <tbody>
                          {filteredPlans.map(p => (
                            <tr key={p.planId}>
                              <td>
                                <div className="cell-avatar">
                                  <div className="avatar-square">🛠️</div>
                                  <div>
                                    <div className="cell-primary">{p.vehicleRegNumber || `Vehicle #${p.vehicleId}`}</div>
                                    <div className="cell-secondary">Plan #{p.planId}</div>
                                  </div>
                                </div>
                              </td>
                              <td>{p.frequencyDays ? `Every ${p.frequencyDays} days` : "—"}</td>
                              <td>
                                {p.nextDueDate ? (
                                  <span className={new Date(p.nextDueDate) < new Date() ? "co-overdue-date" : ""}>
                                    {p.nextDueDate.split("T")[0]}
                                  </span>
                                ) : "—"}
                              </td>
                              <td><Badge status={p.status} type="maintenance" /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
              </div>
              {!loading && filteredPlans.length > 0 && (
                <div className="result-count">Showing {filteredPlans.length} of {maintPlans.length} plans</div>
              )}
            </>
          )}

          {/* ── MAINTENANCE RECORDS ── */}
          {activeTab === "maint-recs" && (
            <>
              <div className="page-header">
                <div>
                  <div className="page-title">Maintenance Records</div>
                  <div className="page-subtitle">{maintRecords.length} total · {stats.recCompleted} completed</div>
                </div>
              </div>
              <div className="search-bar">
                <input className="search-input" value={recSearch}
                  onChange={e => setRecSearch(e.target.value)}
                  placeholder="Search by vehicle, task or performed by..." />
                <div className="filter-pills">
                  {REC_FILTERS.map(f => (
                    <button key={f} className={`filter-pill${recFilter === f ? " active" : ""}`}
                      onClick={() => setRecFilter(f)}>{f.replace("_", " ")}</button>
                  ))}
                </div>
              </div>
              <div className="table-card">
                {loading ? <div className="loading-state">Loading maintenance records...</div>
                  : filteredRecs.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">📝</div>
                      <div className="empty-title">No maintenance records found</div>
                      <div className="empty-sub">Try a different search term</div>
                    </div>
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead><tr>{["Vehicle", "Task", "Performed By", "Date", "Cost", "Status"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                        <tbody>
                          {filteredRecs.map(r => (
                            <tr key={r.maintId}>
                              <td>
                                <div className="cell-avatar">
                                  <div className="avatar-square">📝</div>
                                  <div>
                                    <div className="cell-primary">{r.vehicleRegNumber || `#${r.vehicleId}`}</div>
                                    <div className="cell-secondary">Maint #{r.maintId}</div>
                                  </div>
                                </div>
                              </td>
                              <td><div className="findings-text" title={r.taskDescription}>{r.taskDescription || "—"}</div></td>
                              <td>{r.performedBy || "—"}</td>
                              <td>{r.performedAt ? r.performedAt.split("T")[0] : "—"}</td>
                              <td>{r.cost != null ? `₹${r.cost}` : "—"}</td>
                              <td><Badge status={r.status} type="maintenance" /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
              </div>
              {!loading && filteredRecs.length > 0 && (
                <div className="result-count">Showing {filteredRecs.length} of {maintRecords.length} records</div>
              )}
            </>
          )}

          {/* ── PASSENGER REPORTS ── */}
          {activeTab === "reports" && (
            <>
              <div className="page-header">
                <div>
                  <div className="page-title">Passenger Reports</div>
                  <div className="page-subtitle">{passengerReps.length} total · {stats.repPending} pending review</div>
                </div>
              </div>
              <div className="search-bar">
                <input className="search-input" value={repSearch}
                  onChange={e => setRepSearch(e.target.value)}
                  placeholder="Search by passenger, category or message..." />
                <div className="filter-pills">
                  {REP_FILTERS.map(f => (
                    <button key={f} className={`filter-pill${repFilter === f ? " active" : ""}`}
                      onClick={() => setRepFilter(f)}>{f.replace("_", " ")}</button>
                  ))}
                </div>
              </div>
              <div className="table-card">
                {loading ? <div className="loading-state">Loading passenger reports...</div>
                  : filteredReps.length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-icon">📋</div>
                      <div className="empty-title">No passenger reports found</div>
                      <div className="empty-sub">Try a different search term</div>
                    </div>
                  ) : (
                    <div className="table-wrap">
                      <table>
                        <thead><tr>{["Report", "Passenger", "Category", "Submitted", "Status", "Actions"].map(h => <th key={h}>{h}</th>)}</tr></thead>
                        <tbody>
                          {filteredReps.map(r => (
                            <tr key={r.reportId}>
                              <td>
                                <div className="cell-avatar">
                                  <div className="co-report-icon">📋</div>
                                  <div>
                                    <div className="cell-primary">Report #{r.reportId}</div>
                                    <div className="cell-secondary">Schedule #{r.scheduleId || "—"}</div>
                                  </div>
                                </div>
                              </td>
                              <td>Passenger #{r.passengerId}</td>
                              <td>{r.category || "—"}</td>
                              <td>{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "—"}</td>                            <td><Badge status={r.status} type="report" /></td>
                              <td><button className="btn-edit" onClick={() => setViewReport(r)}>View</button></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
              </div>
              {!loading && filteredReps.length > 0 && (
                <div className="result-count">Showing {filteredReps.length} of {passengerReps.length} reports</div>
              )}
            </>
          )}

        </div>
      </div>

      {(inspModal === "create" || inspModal === "edit") && (
        <InspectionModal
          mode={inspModal} inspection={selInsp}
          onClose={() => setInspModal(null)}
          onSave={inspModal === "create" ? handleInspCreate : handleInspUpdate}
          saving={inspSaving} error={inspErr}
          vehicles={vehicles} currentOfficerId={myOfficerId}
        />
      )}
      {showInspDel && (
        <DeleteModal
          title="Delete Inspection Record"
          name={`Inspection #${selInsp?.inspectionId}`}
          onClose={() => setShowInspDel(false)}
          onConfirm={handleInspDelete}
          deleting={inspDeleting}
        />
      )}
      {viewReport && (
        <ReportViewModal report={viewReport} onClose={() => setViewReport(null)} />
      )}

    </div>
  );
};

export default ComplianceDashboard;
