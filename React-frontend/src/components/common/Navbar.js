<<<<<<< HEAD
import React from "react";
import { useAuth } from "../../context/AuthContext";
import "../../assets/styles/navbar.css";


const Navbar = ({ title }) => {
  const { user, logout } = useAuth();
=======
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import "../../assets/styles/navbar.css";

const Navbar = ({ title }) => {
  const { user, logout } = useAuth();
  const [now, setNow] = useState(new Date());

  // Live clock — updates every second
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
>>>>>>> 434461f (Trip Log)

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

<<<<<<< HEAD
  return (
    <header className="navbar">
      <div className="navbar-left">
        <h2 className="navbar-title">{title}</h2>
=======
  const greeting = now.getHours() < 12 ? "Good morning"
                 : now.getHours() < 17 ? "Good afternoon"
                 : "Good evening";

  const dateStr = now.toLocaleDateString("en-US", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });

  const timeStr = now.toLocaleTimeString("en-US", {
    hour: "2-digit", minute: "2-digit", hour12: true,
  });

  return (
    <header className="navbar">
      <div className="navbar-left">
        <div className="navbar-greeting">
          {greeting}, {user?.name?.split(" ")[0]}! 👋
        </div>
        <div className="navbar-date">{dateStr} • {timeStr}</div>
>>>>>>> 434461f (Trip Log)
      </div>
      <div className="navbar-right">
        <div className="navbar-user">
          <div className="navbar-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="navbar-user-info">
            <span className="navbar-user-name">{user?.name}</span>
            <span className="navbar-user-role">
              {user?.role?.replace(/_/g, " ")}
            </span>
          </div>
        </div>
        <button className="navbar-logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;