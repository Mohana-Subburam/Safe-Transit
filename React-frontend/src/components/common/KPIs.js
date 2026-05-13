import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllKPIs, createKPI, updateKPI, deleteKPI,
  getAllOpsManagers,
} from "../../services/adminServices";


import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/kpis.css";

// ── Progress bar ──────────────────────────────────────
const ProgressBar = ({ current, target }) => {
  if (!target) return <span>—</span>;
  const pct    = Math.min((current / target) * 100, 100).toFixed(0);
  const cls    = pct >= 75 ? "high" : pct >= 40 ? "mid" : "low";
  return (
    <div className="kpi-progress-wrap">
      <div className="kpi-progress-bar-bg">
        <div className="kpi-progress-bar-fill"
          style={{ width: `${pct}%` }}
          // inline width only — class handles colour
          data-pct={pct}
        />
      </div>
      <div className="kpi-progress-label">
        <span>{current ?? 0}</span>
        <span>{pct}% of {target}</span>
      </div>
    </div>
  );
};

// ── Period badge ──────────────────────────────────────
const PeriodBadge = ({ period }) => {
  if (!period) return <span>—</span>;
  const classMap = {
    DAILY:     "badge badge-period-daily",
    WEEKLY:    "badge badge-period-weekly",
    MONTHLY:   "badge badge-period-monthly",
    QUARTERLY: "badge badge-period-quarterly",
    YEARLY:    "badge badge-period-yearly",
  };
  return <span className={classMap[period] || "badge badge-period-monthly"}>{period}</span>;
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
  name:               "",
  definition:         "",
  target:             "",
  currentValue:       "",
  reportingPeriod:    "",
  operationsManagerId:"",
};

const PERIOD_OPTIONS = [
  { value: "DAILY",     label: "Daily" },
  { value: "WEEKLY",    label: "Weekly" },
  { value: "MONTHLY",   label: "Monthly" },
  { value: "QUARTERLY", label: "Quarterly" },
  { value: "YEARLY",    label: "Yearly" },
];

const PERIOD_FILTERS = ["ALL", "DAILY", "WEEKLY", "MONTHLY", "QUARTERLY", "YEARLY"];

// ── Modal ─────────────────────────────────────────────
const Modal = ({ mode, kpi, onClose, onSave, saving, error, managers }) => {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (mode === "edit" && kpi) {
      setForm({
        name:                kpi.name                || "",
        definition:          kpi.definition          || "",
        target:              kpi.target              || "",
        currentValue:        kpi.currentValue        || "",
        reportingPeriod:     kpi.reportingPeriod     || "",
        operationsManagerId: kpi.operationsManagerId || "",
      });
    } else { setForm(EMPTY_FORM); }
  }, [mode, kpi]);

  const handleChange = e =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = () => {
    onSave({
      name:                form.name.trim(),
      definition:          form.definition.trim(),
      target:              form.target       ? Number(form.target)       : null,
      currentValue:        form.currentValue ? Number(form.currentValue) : null,
      reportingPeriod:     form.reportingPeriod || null,
      operationsManagerId: form.operationsManagerId
        ? Number(form.operationsManagerId) : null,
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">
              {mode === "create" ? "Add New KPI" : "Edit KPI"}
            </div>
            <div className="modal-subtitle">
              {mode === "create"
                ? "Define a new key performance indicator"
                : "Update KPI information"}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {error && <div className="modal-error">{error}</div>}
          <div className="form-grid">

            <Field label="KPI name" name="name"
              value={form.name} onChange={handleChange}
              required placeholder="e.g. On-time delivery rate" />

            <SelectField label="Reporting period" name="reportingPeriod"
              value={form.reportingPeriod} onChange={handleChange}
              required options={PERIOD_OPTIONS} />

            <Field label="Target value" name="target"
              value={form.target} onChange={handleChange}
              type="number" required placeholder="e.g. 100" />

            <Field label="Current value" name="currentValue"
              value={form.currentValue} onChange={handleChange}
              type="number" required placeholder="e.g. 75" />

            <SelectField label="Operations Manager" name="operationsManagerId"
              value={form.operationsManagerId} onChange={handleChange}
              required options={managers.map(m => ({
                value: m.operationsManagerId,
                label: m.name,
              }))} />

            <div className="form-field full">
              <label>Definition <span className="req">*</span></label>
              <textarea
                name="definition" value={form.definition}
                onChange={handleChange} rows={3}
                placeholder="Describe what this KPI measures (min 10 chars)..."
                style={{ resize: "vertical" }}
              />
            </div>

          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSubmit} disabled={saving}>
            {saving ? "Saving..." : mode === "create" ? "Create KPI" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Delete Modal ──────────────────────────────────────
const DeleteModal = ({ kpi, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete KPI</div>
        <div className="delete-message">
          Are you sure you want to delete <strong>{kpi?.name}</strong>?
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
const KPIs = () => {
  const { user } = useAuth();
  const isOpsManager = user?.role === "OPERATIONS_MANAGER"; // no delete
  const [collapsed, setCollapsed] = useState(false);
  const [kpis,      setKpis]      = useState([]);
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
      const [kpiRes, mgrRes] = await Promise.allSettled([
        getAllKPIs(),
        getAllOpsManagers(),
      ]);
      setKpis(kpiRes.status === "fulfilled"
        ? kpiRes.value.data?.data || kpiRes.value.data || [] : []);
      setManagers(mgrRes.status === "fulfilled"
        ? mgrRes.value.data?.data || mgrRes.value.data || [] : []);
    } catch {
      setToast({ msg: "Failed to load KPIs", type: "error" });
      setTimeout(() => setToast(null), 3000);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const filtered = kpis.filter(k => {
    const q = search.toLowerCase();
    const matchSearch =
      k.name?.toLowerCase().includes(q) ||
      k.definition?.toLowerCase().includes(q) ||
      k.managerName?.toLowerCase().includes(q);
    return matchSearch && (filter === "ALL" || k.reportingPeriod === filter);
  });

  const handleCreate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await createKPI(form);
      showToast("KPI created successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to create KPI");
    } finally { setSaving(false); }
  };

  const handleUpdate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await updateKPI(selected.kpiId, form);
      showToast("KPI updated successfully");
      setModal(null); fetchAll();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to update KPI");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteKPI(selected.kpiId);
      showToast("KPI deleted successfully");
      setShowDel(false); fetchAll();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete KPI", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };

  return (
    <div className="app-shell">
      <Sidebar role={user?.role} collapsed={collapsed}
        setCollapsed={setCollapsed} />

      <div className="app-main">
        <Navbar title="KPIs" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">KPIs</div>
              <div className="page-subtitle">
                {kpis.length} total key performance indicators
              </div>
            </div>
            <button className="btn-add"
              onClick={() => { setSelected(null); setModalErr(""); setModal("create"); }}>
              + Add KPI
            </button>
          </div>

          <div className="search-bar">
            <input className="search-input" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, definition or manager..." />
            <div className="filter-pills">
              {PERIOD_FILTERS.map(f => (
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
              <div className="loading-state">Loading KPIs...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📈</div>
                <div className="empty-title">No KPIs found</div>
                <div className="empty-sub">
                  {search ? "Try a different search term" : "Click '+ Add KPI' to get started"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["KPI", "Manager", "Period",
                        "Progress", "Definition", "Actions"].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(k => (
                      <tr key={k.kpiId}>
                        <td>
                          <div className="cell-avatar">
                            <div className="kpi-icon">📈</div>
                            <div>
                              <div className="kpi-name">{k.name}</div>
                            </div>
                          </div>
                        </td>
                        <td>{k.managerName || k.operationsManagerId || "—"}</td>
                        <td><PeriodBadge period={k.reportingPeriod} /></td>
                        <td>
                          <ProgressBar
                            current={k.currentValue}
                            target={k.target} />
                        </td>
                        <td>
                          <div className="kpi-definition" title={k.definition}>
                            {k.definition || "—"}
                          </div>
                        </td>
                        <td>
                          <div className="action-btns">
                            <button className="btn-edit"
                              onClick={() => {
                                setSelected(k);
                                setModalErr("");
                                setModal("edit");
                              }}>Edit</button>
                            {!isOpsManager && (
                              <button className="btn-delete"
                                onClick={() => {
                                  setSelected(k);
                                  setShowDel(true);
                                }}>Delete</button>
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
              Showing {filtered.length} of {kpis.length} KPIs
            </div>
          )}

        </div>
      </div>

      {(modal === "create" || modal === "edit") && (
        <Modal mode={modal} kpi={selected}
          onClose={() => setModal(null)}
          onSave={modal === "create" ? handleCreate : handleUpdate}
          saving={saving} error={modalErr}
          managers={managers} />
      )}

      {showDel && (
        <DeleteModal kpi={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting} />
      )}
    </div>
  );
};

export default KPIs;