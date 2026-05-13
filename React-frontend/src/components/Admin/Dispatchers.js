import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllDispatchers, createDispatcher, updateDispatcher, deleteDispatcher,
} from "../../services/adminServices";
import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/dispatchers.css";

// ── Badge ─────────────────────────────────────────────
const Badge = ({ status }) => {
  const classMap = {
    ACTIVE:     "badge badge-active",
    INACTIVE:   "badge badge-inactive",
    SUSPENDED:  "badge badge-suspended",
    TERMINATED: "badge badge-terminated",
  };
  return <span className={classMap[status] || "badge badge-inactive"}>{status}</span>;
};

// ── Field ─────────────────────────────────────────────
const Field = ({ label, name, value, onChange, type = "text", required }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <input type={type} name={name} value={value}
      onChange={onChange} autoComplete="off" />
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
  name: "", email: "", password: "", phone: "",
  emergencyContact: "", address: "", bloodGroup: "", sex: "", status: "",
};

const SEX_OPTIONS = [
  { value: "MALE",   label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER",  label: "Other" },
];

const STATUS_OPTIONS = [
  { value: "ACTIVE",     label: "Active" },
  { value: "INACTIVE",   label: "Inactive" },
  { value: "SUSPENDED",  label: "Suspended" },
  { value: "TERMINATED", label: "Terminated" },
];

const STATUS_FILTERS = ["ALL", "ACTIVE", "INACTIVE", "SUSPENDED", "TERMINATED"];

// ── Modal ─────────────────────────────────────────────
const Modal = ({ mode, dispatcher, onClose, onSave, saving, error }) => {
  const [form, setForm]         = useState(EMPTY_FORM);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (mode === "edit" && dispatcher) {
      setForm({
        name:             dispatcher.name             || "",
        email:            dispatcher.email            || "",
        password:         "",
        phone:            dispatcher.phone            || "",
        emergencyContact: dispatcher.emergencyContact || "",
        address:          dispatcher.address          || "",
        bloodGroup:       dispatcher.bloodGroup       || "",
        sex:              dispatcher.sex              || "",
        status:           dispatcher.status           || "",
      });
    } else { setForm(EMPTY_FORM); }
  }, [mode, dispatcher]);

  const handleChange = e =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = () => {
    const payload = { ...form };
    if (mode === "edit" && !payload.password) delete payload.password;
    onSave(payload);
  };

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">
              {mode === "create" ? "Add New Dispatcher" : "Edit Dispatcher"}
            </div>
            <div className="modal-subtitle">
              {mode === "create"
                ? "Fill in the details to create a new dispatcher"
                : "Update dispatcher information"}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {error && <div className="modal-error">{error}</div>}
          <div className="form-grid">
            <Field label="Full name" name="name"  value={form.name}
              onChange={handleChange} required />
            <Field label="Email"     name="email" value={form.email}
              onChange={handleChange} type="email" required />

            <div className="form-field">
              <label>
                Password{mode === "create" && <span className="req"> *</span>}
              </label>
              <div className="pw-wrap">
                <input
                  type={showPass ? "text" : "password"}
                  name="password" value={form.password}
                  onChange={handleChange} autoComplete="new-password"
                  placeholder={mode === "edit" ? "Leave blank to keep current" : ""}
                />
                <button type="button" className="pw-toggle"
                  onClick={() => setShowPass(p => !p)}>
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <Field label="Phone"             name="phone"
              value={form.phone}            onChange={handleChange} required />
            <Field label="Emergency contact" name="emergencyContact"
              value={form.emergencyContact} onChange={handleChange} />
            <Field label="Blood group"       name="bloodGroup"
              value={form.bloodGroup}       onChange={handleChange} />

            <div className="form-field full">
              <label>Address</label>
              <input type="text" name="address" value={form.address}
                onChange={handleChange} autoComplete="off" />
            </div>

            <SelectField label="Sex" name="sex" value={form.sex}
              onChange={handleChange} options={SEX_OPTIONS} />

            {mode === "edit" && (
              <SelectField label="Status" name="status" value={form.status}
                onChange={handleChange} options={STATUS_OPTIONS} />
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSubmit} disabled={saving}>
            {saving ? "Saving..." : mode === "create" ? "Create Dispatcher" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Delete Modal ──────────────────────────────────────
const DeleteModal = ({ dispatcher, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete Dispatcher</div>
        <div className="delete-message">
          Are you sure you want to delete <strong>{dispatcher?.name}</strong>?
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
const Dispatchers = () => {
  const { user } = useAuth();
  const [collapsed,    setCollapsed]    = useState(false);
  const [dispatchers,  setDispatchers]  = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState("");
  const [filter,       setFilter]       = useState("ALL");
  const [modal,        setModal]        = useState(null);
  const [selected,     setSelected]     = useState(null);
  const [saving,       setSaving]       = useState(false);
  const [deleting,     setDeleting]     = useState(false);
  const [showDel,      setShowDel]      = useState(false);
  const [modalErr,     setModalErr]     = useState("");
  const [toast,        setToast]        = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchDispatchers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllDispatchers();
      setDispatchers(res.data?.data || []);
    } catch { showToast("Failed to load dispatchers", "error"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchDispatchers(); }, [fetchDispatchers]);

  const filtered = dispatchers.filter(d => {
    const q = search.toLowerCase();
    const matchSearch =
      d.name?.toLowerCase().includes(q) ||
      d.email?.toLowerCase().includes(q) ||
      d.phone?.includes(search);
    return matchSearch && (filter === "ALL" || d.status === filter);
  });

  const handleCreate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await createDispatcher(form);
      showToast("Dispatcher created successfully");
      setModal(null); fetchDispatchers();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to create dispatcher");
    } finally { setSaving(false); }
  };

  const handleUpdate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await updateDispatcher(selected.dispatcherId, form);
      showToast("Dispatcher updated successfully");
      setModal(null); fetchDispatchers();
    } catch (e) {
      setModalErr(e.response?.data?.message || "Failed to update dispatcher");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteDispatcher(selected.dispatcherId);
      showToast("Dispatcher deleted successfully");
      setShowDel(false); fetchDispatchers();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete dispatcher", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };

  return (
    <div className="app-shell">
      <Sidebar active="/admin/dispatchers" collapsed={collapsed}
        setCollapsed={setCollapsed} />

      <div className="app-main">
        <Navbar title="Dispatchers" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Dispatchers</div>
              <div className="page-subtitle">
                {dispatchers.length} total · {dispatchers.filter(d => d.status === "ACTIVE").length} active
              </div>
            </div>
            <button className="btn-add"
              onClick={() => { setSelected(null); setModalErr(""); setModal("create"); }}>
              + Add Dispatcher
            </button>
          </div>

          <div className="search-bar">
            <input className="search-input" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email or phone..." />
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
              <div className="loading-state">Loading dispatchers...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📡</div>
                <div className="empty-title">No dispatchers found</div>
                <div className="empty-sub">
                  {search
                    ? "Try a different search term"
                    : "Click '+ Add Dispatcher' to get started"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Dispatcher", "Phone", "Emergency Contact",
                        "Blood Group", "Sex", "Status", "Actions"].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(d => (
                      <tr key={d.dispatcherId}>
                        <td>
                          <div className="cell-avatar">
                            <div className="dispatcher-avatar">
                              {d.name?.[0]?.toUpperCase() || "D"}
                            </div>
                            <div>
                              <div className="cell-primary">{d.name}</div>
                              <div className="cell-secondary">{d.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>{d.phone || "—"}</td>
                        <td>{d.emergencyContact || "—"}</td>
                        <td>{d.bloodGroup || "—"}</td>
                        <td>{d.sex || "—"}</td>
                        <td><Badge status={d.status} /></td>
                        <td>
                          <div className="action-btns">
                            <button className="btn-edit"
                              onClick={() => {
                                setSelected(d);
                                setModalErr("");
                                setModal("edit");
                              }}>
                              Edit
                            </button>
                            <button className="btn-delete"
                              onClick={() => {
                                setSelected(d);
                                setShowDel(true);
                              }}>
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
              Showing {filtered.length} of {dispatchers.length} dispatchers
            </div>
          )}

        </div>
      </div>

      {(modal === "create" || modal === "edit") && (
        <Modal mode={modal} dispatcher={selected}
          onClose={() => setModal(null)}
          onSave={modal === "create" ? handleCreate : handleUpdate}
          saving={saving} error={modalErr} />
      )}

      {showDel && (
        <DeleteModal dispatcher={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting} />
      )}
    </div>
  );
};

export default Dispatchers;