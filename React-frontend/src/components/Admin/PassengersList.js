import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { getAllPassengers, deletePassenger } from "../../services/adminServices";

import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/passengers.css";


const Badge = ({ status }) => {
  const classMap = {
    ACTIVE:   "badge badge-passenger-active",
    INACTIVE: "badge badge-passenger-inactive",
  };
  return (
    <span className={classMap[status] || "badge badge-passenger-inactive"}>
      {status}
    </span>
  );
};

const DeleteModal = ({ passenger, onClose, onConfirm, deleting }) => (
  <div className="modal-overlay">
    <div className="modal modal-sm">
      <div className="modal-body">
        <div className="delete-icon">🗑️</div>
        <div className="delete-title">Delete Passenger</div>
        <div className="delete-message">
          Are you sure you want to delete <strong>{passenger?.name}</strong>?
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

const PassengersList = () => {
  const { user } = useAuth();
  const [collapsed,  setCollapsed]  = useState(false);
  const [passengers, setPassengers] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState("");
  const [filter,     setFilter]     = useState("ALL");
  const [selected,   setSelected]   = useState(null);
  const [deleting,   setDeleting]   = useState(false);
  const [showDel,    setShowDel]    = useState(false);
  const [toast,      setToast]      = useState(null);

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── KEY FIX: inline setToast instead of calling showToast ──
  // showToast is not stable across renders so putting it in
  // useCallback deps would cause infinite re-renders
  const fetchPassengers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllPassengers();
      setPassengers(res.data?.data || []);
    } catch {
      setToast({ msg: "Failed to load passengers", type: "error" });
      setTimeout(() => setToast(null), 3000);
    } finally {
      setLoading(false);
    }
  }, []); // ← empty array — stable reference, no loop

  useEffect(() => { fetchPassengers(); }, [fetchPassengers]);

  const filtered = passengers.filter(p => {
    const q = search.toLowerCase();
    const matchSearch =
      p.name?.toLowerCase().includes(q) ||
      p.email?.toLowerCase().includes(q) ||
      p.phone?.includes(search);
    return matchSearch && (filter === "ALL" || p.status === filter);
  });

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deletePassenger(selected.passengerId);
      showToast("Passenger deleted successfully");
      setShowDel(false);
      fetchPassengers();
    } catch (e) {
      showToast(e.response?.data?.message || "Failed to delete passenger", "error");
      setShowDel(false);
    } finally { setDeleting(false); }
  };

  const STATUS_FILTERS = ["ALL", "ACTIVE", "INACTIVE"];

  return (
    <div className="app-shell">
      <Sidebar active="/admin/passengers" collapsed={collapsed}
        setCollapsed={setCollapsed} />

      <div className="app-main">
        <Navbar title="Passengers" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Passengers</div>
              <div className="page-subtitle">
                {passengers.length} total
                · {passengers.filter(p => p.status === "ACTIVE").length} active
                · Passengers self-register via the signup page
              </div>
            </div>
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
              <div className="loading-state">Loading passengers...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🧍</div>
                <div className="empty-title">No passengers found</div>
                <div className="empty-sub">
                  {search
                    ? "Try a different search term"
                    : "Passengers register themselves via the signup page"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["Passenger", "Phone", "Sex", "Status", "Registered On", "Actions"].map(h => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => (
                      <tr key={p.passengerId}>
                        <td>
                          <div className="cell-avatar">
                            <div className="passenger-avatar">
                              {p.name?.[0]?.toUpperCase() || "P"}
                            </div>
                            <div>
                              <div className="cell-primary">{p.name}</div>
                              <div className="cell-secondary">{p.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>{p.phone || "—"}</td>
                        <td>{p.sex || "—"}</td>
                        <td><Badge status={p.status} /></td>
                        <td>
                          {p.createdAt
                            ? new Date(p.createdAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td>
                          <div className="action-btns">
                            <button className="btn-delete"
                              onClick={() => { setSelected(p); setShowDel(true); }}>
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
              Showing {filtered.length} of {passengers.length} passengers
            </div>
          )}

        </div>
      </div>

      {showDel && (
        <DeleteModal passenger={selected}
          onClose={() => setShowDel(false)}
          onConfirm={handleDelete}
          deleting={deleting} />
      )}
    </div>
  );
};

export default PassengersList;