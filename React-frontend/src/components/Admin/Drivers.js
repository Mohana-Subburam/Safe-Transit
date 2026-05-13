import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getAllDrivers, createDriver, updateDriver, deleteDriver,
} from "../../services/adminServices";
import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/driver.css";


const Badge = ({ status }) => {
  const classMap = {
    ACTIVE:     "badge badge-driver-active",
    INACTIVE:   "badge badge-driver-inactive",
    SUSPENDED:  "badge badge-driver-suspended",
    TERMINATED: "badge badge-driver-terminated",
  };
  return <span className={classMap[status] || "badge badge-driver-inactive"}>{status}</span>;
};

const Field = ({ label, name, value, onChange, type = "text", required }) => (
  <div className="form-field">
    <label>{label}{required && <span className="req"> *</span>}</label>
    <input type={type} name={name} value={value} onChange={onChange} autoComplete="off" />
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

const EMPTY_FORM = {
  name: "", email: "", password: "", phone: "",
  licence: "", emergencyContact: "", address: "",
  bloodGroup: "", sex: "", status: "",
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

const Modal = ({ mode, driver, onClose, onSave, saving, error }) => {
  const [form, setForm]         = useState(EMPTY_FORM);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (mode === "edit" && driver) {
      setForm({
        name: driver.name || "", email: driver.email || "",
        password: "", phone: driver.phone || "",
        licence: driver.licence || "", emergencyContact: driver.emergencyContact || "",
        address: driver.address || "", bloodGroup: driver.bloodGroup || "",
        sex: driver.sex || "", status: driver.status || "",
      });
    } else { setForm(EMPTY_FORM); }
  }, [mode, driver]);

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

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
            <div className="modal-title">{mode === "create" ? "Add New Driver" : "Edit Driver"}</div>
            <div className="modal-subtitle">
              {mode === "create" ? "Fill in the details to create a new driver" : "Update driver information"}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          {error && <div className="modal-error">{error}</div>}
          <div className="form-grid">
            <Field label="Full name"   name="name"  value={form.name}  onChange={handleChange} required />
            <Field label="Email"       name="email" value={form.email} onChange={handleChange} type="email" required />
            <div className="form-field">
              <label>Password{mode === "create" && <span className="req"> *</span>}</label>
              <div className="pw-wrap">
                <input type={showPass ? "text" : "password"} name="password"
                  value={form.password} onChange={handleChange}
                  autoComplete="new-password"
                  placeholder={mode === "edit" ? "Leave blank to keep current" : ""} />
                <button type="button" className="pw-toggle"
                  onClick={() => setShowPass(p => !p)}>
                  {showPass ? "Hide" : "Show"}
                </button>
              </div>
            </div>
            <Field label="Phone"             name="phone"            value={form.phone}            onChange={handleChange} required />
            <Field label="Licence number"    name="licence"          value={form.licence}          onChange={handleChange} required />
            <Field label="Emergency contact" name="emergencyContact" value={form.emergencyContact} onChange={handleChange} />
            <div className="form-field full">
              <label>Address</label>
              <input type="text" name="address" value={form.address} onChange={handleChange} autoComplete="off" />
            </div>
            <Field label="Blood group" name="bloodGroup" value={form.bloodGroup} onChange={handleChange} />
            <SelectField label="Sex" name="sex" value={form.sex} onChange={handleChange} options={SEX_OPTIONS} />
            {mode === "edit" && (
              <SelectField label="Status" name="status" value={form.status} onChange={handleChange} options={STATUS_OPTIONS} />
            )}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handleSubmit} disabled={saving}>
            {saving ? "Saving..." : mode === "create" ? "Create Driver" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

const DeleteModal = ({ driver, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete Driver</div>
        <div className="delete-message">
          Are you sure you want to delete <strong>{driver?.name}</strong>?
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

const Drivers = () => {
  const { user, logout } = useAuth();
  const isDispatcher = user?.role === "DISPATCHER";
  const isReadOnly   = user?.role === "OPERATIONS_MANAGER";
  const [collapsed, setCollapsed] = useState(false);
  const [drivers,   setDrivers]   = useState([]);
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

  const fetchDrivers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllDrivers();
      setDrivers(res.data?.data || []);
    } catch { showToast("Failed to load drivers", "error"); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchDrivers(); }, [fetchDrivers]);

  const filtered = drivers.filter(d => {
    const q = search.toLowerCase();
    const matchSearch =
      d.name?.toLowerCase().includes(q) || d.email?.toLowerCase().includes(q) ||
      d.phone?.includes(search) || d.licence?.toLowerCase().includes(q);
    return matchSearch && (filter === "ALL" || d.status === filter);
  });

  const handleCreate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await createDriver(form);
      showToast("Driver created successfully");
      setModal(null); fetchDrivers();
    } catch (e) { setModalErr(e.response?.data?.message || "Failed to create driver"); }
    finally { setSaving(false); }
  };

  const handleUpdate = async (form) => {
    setSaving(true); setModalErr("");
    try {
      await updateDriver(selected.driverId, form);
      showToast("Driver updated successfully");
      setModal(null); fetchDrivers();
    } catch (e) { setModalErr(e.response?.data?.message || "Failed to update driver"); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteDriver(selected.driverId);
      showToast("Driver deleted successfully");
      setShowDel(false); fetchDrivers();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete driver", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };

  const handleLogout = () => { logout(); window.location.href = "/login"; };

  return (
    <div className="app-shell">
      <Sidebar active={isDispatcher ? "/dispatcher/drivers" : "/admin/drivers"} collapsed={collapsed} setCollapsed={setCollapsed} role={user?.role} />

      <div className="app-main">
        <Navbar title="Drivers" subtitle="Manage all drivers" user={user} onLogout={handleLogout} />

        <div className="app-content">
          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Drivers</div>
              <div className="page-subtitle">
                {drivers.length} total · {drivers.filter(d => d.status === "ACTIVE").length} active
              </div>
            </div>
            {!isDispatcher && !isReadOnly && (
<button className="btn-add"
    onClick={() => { setSelected(null); setModalErr(""); setModal("create"); }}>
    + Add Driver
</button>
)}
 
          </div>

          <div className="search-bar">
            <input className="search-input" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, email, phone or licence..." />
            <div className="filter-pills">
              {STATUS_FILTERS.map(f => (
                <button key={f} className={`filter-pill${filter === f ? " active" : ""}`}
                  onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>
          </div>

          <div className="table-card">
            {loading ? (
              <div className="loading-state">Loading drivers...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🚌</div>
                <div className="empty-title">No drivers found</div>
                <div className="empty-sub">
                  {search ? "Try a different search term" : "Click '+ Add Driver' to get started"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Driver","Phone","Licence","Blood Group","Sex","Status",
                        ...(!isDispatcher && !isReadOnly ? ["Actions"] : [])].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(d => (
                      <tr key={d.driverId}>
                        <td>
                          <div className="cell-avatar">
                            <div className="driver-avatar">{d.name?.[0]?.toUpperCase() || "D"}</div>
                            <div>
                              <div className="cell-primary">{d.name}</div>
                              <div className="cell-secondary">{d.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>{d.phone || "—"}</td>
                        <td><span className="licence-text">{d.licence || "—"}</span></td>
                        <td>{d.bloodGroup || "—"}</td>
                        <td>{d.sex || "—"}</td>
                        <td><Badge status={d.status} /></td>
                        {!isDispatcher && !isReadOnly ? (
                          <td>
                            <div className="action-btns">
                              <button className="btn-edit"
                                onClick={() => { setSelected(d); setModalErr(""); setModal("edit"); }}>Edit</button>
                              <button className="btn-delete"
                                onClick={() => { setSelected(d); setShowDel(true); }}>Delete</button>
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
            <div className="result-count">Showing {filtered.length} of {drivers.length} drivers</div>
          )}
        </div>
      </div>

      {(modal === "create" || modal === "edit") && (
        <Modal mode={modal} driver={selected} onClose={() => setModal(null)}
          onSave={modal === "create" ? handleCreate : handleUpdate}
          saving={saving} error={modalErr} />
      )}
      {showDel && (
        <DeleteModal driver={selected} onClose={() => setShowDel(false)}
          onConfirm={handleDelete} deleting={deleting} />
      )}
    </div>
  );
};

export default Drivers;