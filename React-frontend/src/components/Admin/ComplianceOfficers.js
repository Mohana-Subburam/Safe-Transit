import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllComplianceOfficers, createComplianceOfficer,
  updateComplianceOfficer, deleteComplianceOfficer,
} from "../../services/adminServices";
import {
  validateName, validateEmail, validatePassword,
  validatePhone, validateBloodGroup, validateAddress,
  collectErrors, hasErrors, parseBackendError,
} from "../../utils/validators";
import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/complianceOfficers.css";

// ── Badge ─────────────────────────────────────────────
const Badge = ({ status }) => {
  const classMap = {
    ACTIVE:     "badge badge-active",
    INACTIVE:   "badge badge-inactive",
    SUSPENDED:  "badge badge-suspended",
    TERMINATED: "badge badge-terminated",
  };
  return <span className={classMap[status] || "badge badge-inactive"}>{status || "—"}</span>;
};

// ── Field with inline error ───────────────────────────
const Field = ({ label, name, value, onChange, type = "text",
  required, placeholder, error }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <input type={type} name={name} value={value} onChange={onChange}
      autoComplete="off" placeholder={placeholder || ""}
      className={error ? "input-error" : ""} />
    {error && <div className="field-error">⚠ {error}</div>}
  </div>
);

const SelectField = ({ label, name, value, onChange, options,
  required, error }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <select name={name} value={value} onChange={onChange}
      className={error ? "input-error" : ""}>
      <option value="">Select</option>
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    {error && <div className="field-error">⚠ {error}</div>}
  </div>
);

// ── Constants ─────────────────────────────────────────
const EMPTY_CREATE = {
  name: "", email: "", phone: "", password: "",
  bloodgroup: "", address: "", emergencycontact: "", sex: "",
};

const EMPTY_UPDATE = {
  name: "", email: "", phone: "", password: "",
  bloodGroup: "", address: "", emergencyContact: "",
  sex: "", status: "",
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

// ── Validate create ───────────────────────────────────
const validateCreate = (f) => collectErrors({
  name:             validateName(f.name, 2, 50),
  email:            f.email    ? validateEmail(f.email)          : "Email is required",
  phone:            f.phone    ? validatePhone(f.phone)          : "Phone is required",
  password:         validatePassword(f.password, true),
  emergencycontact: f.emergencycontact ? validatePhone(f.emergencycontact) : null,
  bloodgroup:       validateBloodGroup(f.bloodgroup),
  address:          validateAddress(f.address, 0, 100),
  sex:              !f.sex ? "Sex is required" : null,
});

// ── Validate update ───────────────────────────────────
const validateUpdate = (f) => collectErrors({
  name:             f.name             ? validateName(f.name, 3, 100)        : null,
  email:            f.email            ? validateEmail(f.email)              : null,
  phone:            f.phone            ? validatePhone(f.phone)              : null,
  password:         f.password         ? validatePassword(f.password, false) : null,
  emergencyContact: f.emergencyContact ? validatePhone(f.emergencyContact)   : null,
  bloodGroup:       f.bloodGroup       ? validateBloodGroup(f.bloodGroup)    : null,
  address:          f.address          ? validateAddress(f.address, 10, 300) : null,
});

// ── Modal ─────────────────────────────────────────────
const Modal = ({ mode, officer, onClose, onSave, saving, error }) => {
  const isCreate = mode === "create";

  const [form,    setForm]    = useState(isCreate ? EMPTY_CREATE : EMPTY_UPDATE);
  const [errors,  setErrors]  = useState({});
  const [touched, setTouched] = useState({});
  const [showPw,  setShowPw]  = useState(false);

  useEffect(() => {
    if (mode === "edit" && officer) {
      setForm({
        name:             officer.name             || "",
        email:            officer.email            || "",
        phone:            officer.phone            || "",
        password:         "",
        bloodGroup:       officer.bloodGroup       || officer.bloodgroup       || "",
        address:          officer.address          || "",
        emergencyContact: officer.emergencyContact || officer.emergencycontact || "",
        sex:              officer.sex              || "",
        status:           officer.status           || "",
      });
    } else {
      setForm(EMPTY_CREATE);
    }
    setErrors({});
    setTouched({});
  }, [mode, officer]);

  const handleChange = e => {
    const { name, value } = e.target;
    const updated = { ...form, [name]: value };
    setForm(updated);
    setTouched(prev => ({ ...prev, [name]: true }));
    const errs = isCreate ? validateCreate(updated) : validateUpdate(updated);
    setErrors(errs);
  };

  const handleSubmit = () => {
    const allTouched = Object.keys(form).reduce((a, k) => ({ ...a, [k]: true }), {});
    setTouched(allTouched);
    const errs = isCreate ? validateCreate(form) : validateUpdate(form);
    setErrors(errs);
    if (hasErrors(errs)) return;

    if (isCreate) {
      onSave(form);
    } else {
      // Only send fields that have a value — prevents @Size validation
      // firing on empty optional strings in the backend DTO
      const payload = {};
      Object.entries(form).forEach(([k, v]) => {
        if (v !== "" && v !== null && v !== undefined) payload[k] = v;
      });
      onSave(payload);
    }
  };

  const fe = (n) => touched[n] ? errors[n] : undefined;

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div className="modal-title">
              {isCreate ? "Add New Compliance Officer" : "Edit Compliance Officer"}
            </div>
            <div className="modal-subtitle">
              {isCreate
                ? "Fill in the details to create a new compliance officer"
                : "Update compliance officer information"}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {error && (
            <div className="modal-error" style={{ whiteSpace: "pre-line" }}>
              {error}
            </div>
          )}
          <div className="form-grid">

            <Field label="Full name" name="name" value={form.name}
              onChange={handleChange} required
              placeholder="Min 2 characters" error={fe("name")} />

            <Field label="Email" name="email" value={form.email}
              onChange={handleChange} type="email" required
              placeholder="e.g. john@example.com" error={fe("email")} />

            <div className="form-field">
              <label>
                Password{isCreate && <span className="req"> *</span>}
              </label>
              <div className="pw-wrap">
                <input type={showPw ? "text" : "password"} name="password"
                  value={form.password} onChange={handleChange}
                  autoComplete="new-password"
                  placeholder={mode === "edit" ? "Leave blank to keep current" : "Min 6 characters"}
                  className={fe("password") ? "input-error" : ""} />
                <button type="button" className="pw-toggle"
                  onClick={() => setShowPw(p => !p)}>
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
              {fe("password") && <div className="field-error">⚠ {fe("password")}</div>}
            </div>

            <Field label="Phone" name="phone" value={form.phone}
              onChange={handleChange} required
              placeholder="10-digit Indian mobile (6-9 start)"
              error={fe("phone")} />

            {isCreate ? (
              <Field label="Emergency contact" name="emergencycontact"
                value={form.emergencycontact || ""} onChange={handleChange}
                placeholder="10-digit Indian mobile"
                error={fe("emergencycontact")} />
            ) : (
              <Field label="Emergency contact" name="emergencyContact"
                value={form.emergencyContact || ""} onChange={handleChange}
                placeholder="10-digit Indian mobile"
                error={fe("emergencyContact")} />
            )}

            {isCreate ? (
              <Field label="Blood group" name="bloodgroup"
                value={form.bloodgroup || ""} onChange={handleChange}
                placeholder="e.g. A+, B-, O+" error={fe("bloodgroup")} />
            ) : (
              <Field label="Blood group" name="bloodGroup"
                value={form.bloodGroup || ""} onChange={handleChange}
                placeholder="e.g. A+, B-, O+" error={fe("bloodGroup")} />
            )}

            <div className="form-field full">
              <label>
                Address
                {!isCreate && (
                  <span style={{ fontSize: 10, color: "#9ca3af", marginLeft: 4 }}>
                    (min 10 chars if provided)
                  </span>
                )}
              </label>
              <input type="text" name="address" value={form.address || ""}
                onChange={handleChange} autoComplete="off"
                placeholder={isCreate ? "Optional" : "Min 10 characters if provided"}
                className={fe("address") ? "input-error" : ""} />
              {fe("address") && <div className="field-error">⚠ {fe("address")}</div>}
            </div>

            <SelectField label="Sex" name="sex" value={form.sex || ""}
              onChange={handleChange} options={SEX_OPTIONS}
              required={isCreate} error={fe("sex")} />

            {!isCreate && (
              <SelectField label="Status" name="status" value={form.status || ""}
                onChange={handleChange} options={STATUS_OPTIONS}
                error={fe("status")} />
            )}

          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSubmit} disabled={saving}>
            {saving ? "Saving..." : isCreate ? "Create Officer" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Delete Modal ──────────────────────────────────────
const DeleteModal = ({ officer, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete Compliance Officer</div>
        <div className="delete-message">
          Are you sure you want to delete <strong>{officer?.name}</strong>?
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
const ComplianceOfficers = () => {
  const { user } = useAuth();
  const [collapsed,  setCollapsed]  = useState(false);
  const [officers,   setOfficers]   = useState([]);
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

  const fetchOfficers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllComplianceOfficers();
      setOfficers(res.data?.data || []);
    } catch {
      showToast("Failed to load compliance officers", "error");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchOfficers(); }, [fetchOfficers]);

  const filtered = officers.filter(o => {
    const q = search.toLowerCase();
    return (
      o.name?.toLowerCase().includes(q) ||
      o.email?.toLowerCase().includes(q) ||
      o.phone?.includes(search)
    ) && (filter === "ALL" || o.status === filter);
  });

  const handleCreate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await createComplianceOfficer(form);
      showToast("Compliance officer created successfully");
      setModal(null); fetchOfficers();
    } catch (e) {
      setModalErr(parseBackendError(e));
    } finally { setSaving(false); }
  };

  const handleUpdate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await updateComplianceOfficer(selected.officerId, form);
      showToast("Compliance officer updated successfully");
      setModal(null); fetchOfficers();
    } catch (e) {
      setModalErr(parseBackendError(e));
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteComplianceOfficer(selected.officerId);
      showToast("Compliance officer deleted successfully");
      setShowDel(false); fetchOfficers();
    } catch (e) {
      showToast(parseBackendError(e), "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };

  return (
    <div className="app-shell">
      <Sidebar active="/admin/compliance-officers" collapsed={collapsed}
        setCollapsed={setCollapsed} />
      <div className="app-main">
        <Navbar title="Compliance Officers" />
        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Compliance Officers</div>
              <div className="page-subtitle">
                {officers.length} total · {officers.filter(o => o.status === "ACTIVE").length} active
              </div>
            </div>
            <button className="btn-add"
              onClick={() => { setSelected(null); setModalErr(""); setModal("create"); }}>
              + Add Compliance Officer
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
                  onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>
          </div>

          <div className="table-card">
            {loading
              ? <div className="loading-state">Loading compliance officers...</div>
              : filtered.length === 0
                ? (
                  <div className="empty-state">
                    <div className="empty-icon">📋</div>
                    <div className="empty-title">No compliance officers found</div>
                    <div className="empty-sub">
                      {search
                        ? "Try a different search term"
                        : "Click '+ Add Compliance Officer' to get started"}
                    </div>
                  </div>
                )
                : (
                  <div className="table-wrap">
                    <table>
                      <thead>
                        <tr>
                          {["Officer", "Phone", "Sex", "Status", "Actions"].map(h => (
                            <th key={h}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map(o => (
                          <tr key={o.officerId}>
                            <td>
                              <div className="cell-avatar">
                                <div className="compliance-avatar">
                                  {o.name?.[0]?.toUpperCase() || "C"}
                                </div>
                                <div>
                                  <div className="cell-primary">{o.name}</div>
                                  <div className="cell-secondary">{o.email}</div>
                                </div>
                              </div>
                            </td>
                            <td>{o.phone  || "—"}</td>
                            <td>{o.sex    || "—"}</td>
                            <td><Badge status={o.status} /></td>
                            <td>
                              <div className="action-btns">
                                <button className="btn-edit"
                                  onClick={() => {
                                    setSelected(o);
                                    setModalErr("");
                                    setModal("edit");
                                  }}>
                                  Edit
                                </button>
                                <button className="btn-delete"
                                  onClick={() => {
                                    setSelected(o);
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
                )
            }
          </div>

          {!loading && filtered.length > 0 && (
            <div className="result-count">
              Showing {filtered.length} of {officers.length} compliance officers
            </div>
          )}

        </div>
      </div>

      {(modal === "create" || modal === "edit") && (
        <Modal mode={modal} officer={selected}
          onClose={() => setModal(null)}
          onSave={modal === "create" ? handleCreate : handleUpdate}
          saving={saving} error={modalErr} />
      )}

      {showDel && (
        <DeleteModal officer={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting} />
      )}
    </div>
  );
};

export default ComplianceOfficers;