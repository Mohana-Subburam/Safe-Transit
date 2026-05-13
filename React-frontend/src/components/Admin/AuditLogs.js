// src/components/Admin/AuditLogs.js
import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import { getAuditLogs } from "../../services/adminServices";
import Sidebar from "../common/Sidebar";
import Navbar  from "../common/Navbar";
import "../../assets/styles/layout.css";
import "../../assets/styles/auditLogs.css";

// ── Action badge ──────────────────────────────────────
const ActionBadge = ({ action }) => {
  const classMap = {
    CREATE: "badge badge-active",
    UPDATE: "badge badge-assigned",
    DELETE: "badge badge-report-deleted",
    OTHER:  "badge badge-inactive",
  };
  return (
    <span className={classMap[action] || "badge badge-inactive"}>
      {action || "—"}
    </span>
  );
};

// ── Main Page ─────────────────────────────────────────
const AuditLogs = () => {
  const { user }                      = useAuth();
  const [collapsed,   setCollapsed]   = useState(false);
  const [logs,        setLogs]        = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState("");
  const [filter,      setFilter]      = useState("ALL");
  const [page,        setPage]        = useState(0);
  const [totalPages,  setTotalPages]  = useState(0);
  const [totalItems,  setTotalItems]  = useState(0);
  const [toast,       setToast]       = useState(null);

  const PAGE_SIZE = 50;

  const showToast = (msg, type = "error") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchLogs = useCallback(async (pageNum = 0) => {
    setLoading(true);
    try {
      const res  = await getAuditLogs(pageNum, PAGE_SIZE);
      const data = res.data?.data;
      setLogs(data?.content         || []);
      setTotalPages(data?.totalPages  || 0);
      setTotalItems(data?.totalElements || 0);
    } catch {
      showToast("Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLogs(page); }, [page, fetchLogs]);

  const ACTION_FILTERS = ["ALL", "CREATE", "UPDATE", "DELETE"];

  const filtered = logs.filter((l) => {
    const q = search.toLowerCase();
    const matchSearch =
      l.performedBy?.toLowerCase().includes(q) ||
      l.entityName?.toLowerCase().includes(q)  ||
      l.methodName?.toLowerCase().includes(q)  ||
      l.action?.toLowerCase().includes(q);
    return matchSearch && (filter === "ALL" || l.action === filter);
  });

  const handlePageChange = (newPage) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app-shell">
      <Sidebar role={user?.role} collapsed={collapsed} setCollapsed={setCollapsed} />

      <div className="app-main">
        <Navbar title="Audit Logs" />

        <div className="app-content">

          {toast && (
            <div className={`toast toast-${toast.type}`}>
              {toast.type === "success" ? "✅" : "❌"} {toast.msg}
            </div>
          )}

          <div className="page-header">
            <div>
              <div className="page-title">Audit Logs</div>
              <div className="page-subtitle">
                {totalItems} total entries · {PAGE_SIZE} per page
              </div>
            </div>
          </div>

          {/* Search + filter */}
          <div className="search-bar">
            <input
              className="search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by user, entity, method or action..."
            />
            <div className="filter-pills">
              {ACTION_FILTERS.map((f) => (
                <button
                  key={f}
                  className={`filter-pill${filter === f ? " active" : ""}`}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Table */}
          <div className="table-card">
            {loading ? (
              <div className="loading-state">Loading audit logs...</div>
            ) : filtered.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <div className="empty-title">No audit logs found</div>
                <div className="empty-sub">
                  {search ? "Try a different search term" : "No activity recorded yet"}
                </div>
              </div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      {["#", "Action", "Entity", "Method", "Performed By", "Details", "Timestamp"].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((l) => (
                      <tr key={l.auditId}>
                        <td>
                          <div className="cell-secondary">#{l.auditId}</div>
                        </td>
                        <td>
                          <ActionBadge action={l.action} />
                        </td>
                        <td>
                          <div className="cell-primary">{l.entityName || "—"}</div>
                        </td>
                        <td>
                          <div className="cell-secondary" style={{ fontSize: "11px", wordBreak: "break-all" }}>
                            {l.methodName || "—"}
                          </div>
                        </td>
                        <td>
                          <div className="cell-primary">{l.performedBy || "—"}</div>
                        </td>
                        <td>
                          <div
                            className="cell-secondary"
                            style={{ maxWidth: "200px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                            title={l.details}
                          >
                            {l.details || "—"}
                          </div>
                        </td>
                        <td>
                          <div className="cell-secondary" style={{ whiteSpace: "nowrap" }}>
                            {l.performedAt
                              ? new Date(l.performedAt).toLocaleString()
                              : "—"}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination */}
          {!loading && totalPages > 1 && (
            <div className="audit-pagination">
              <button
                className="btn-cancel"
                onClick={() => handlePageChange(page - 1)}
                disabled={page === 0}
              >
                ← Prev
              </button>

              <div className="audit-page-numbers">
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    className={`audit-page-btn${page === i ? " active" : ""}`}
                    onClick={() => handlePageChange(i)}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>

              <button
                className="btn-cancel"
                onClick={() => handlePageChange(page + 1)}
                disabled={page === totalPages - 1}
              >
                Next →
              </button>

              <span className="audit-page-info">
                Page {page + 1} of {totalPages} · Showing {filtered.length} entries
              </span>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AuditLogs;