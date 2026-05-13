// src/components/PassengerSidebar/PassengerSidebar.js
import React from "react";
import { useNavigate } from "react-router-dom";
import logo from "../../assets/images/SafeTransitLogo.png";
import "../../assets/styles/layout.css";



// Only the 3 pages a passenger needs — no admin links
const PASSENGER_NAV = [
  { icon: "🏠", label: "Dashboard",   path: "/passenger/dashboard"  },
  { icon: "🗺️", label: "Routes",      path: "/passenger/routes"     },
  { icon: "📋", label: "My Reports",  path: "/passenger/reports" },
];

const PassengerSidebar = ({ active, collapsed, setCollapsed }) => {
  const navigate = useNavigate();

  return (
    <div className="sidebar" style={{ width: collapsed ? 64 : 220 }}>

      {/* Logo — same markup as admin Sidebar */}
      <div
        className="sidebar-logo"
        style={{
          padding: collapsed ? "1.2rem 0" : "1.2rem 1rem",
          justifyContent: collapsed ? "center" : "flex-start",
        }}
      >
        <img src={logo} alt="SafeTransit logo" className="sidebar-logo-img" />
        {!collapsed && (
          <div>
            <div className="sidebar-logo-name">SafeTransit</div>
            <div className="sidebar-logo-sub">Passenger Portal</div>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="sidebar-nav">
        {PASSENGER_NAV.map((item) => (
          <div
            key={item.path}
            className={`sidebar-nav-item${active === item.path ? " active" : ""}`}
            onClick={() => navigate(item.path)}
            title={collapsed ? item.label : ""}
            style={{
              padding:         collapsed ? "10px 0"   : "10px 1rem",
              justifyContent:  collapsed ? "center"   : "flex-start",
            }}
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            {!collapsed && (
              <span className="sidebar-nav-label">{item.label}</span>
            )}
          </div>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div
        className="sidebar-collapse-btn"
        onClick={() => setCollapsed((c) => !c)}
        style={{ padding: "12px", justifyContent: collapsed ? "center" : "flex-end" }}
      >
        {collapsed ? "→" : "←"}
      </div>
    </div>
  );
};

export default PassengerSidebar;
