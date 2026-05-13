import React from "react";
import { Navigate } from "react-router-dom";
import { getToken, getUser } from "../utils/tokenHelper";

const ProtectedRoute = ({ children, roles }) => {
  const token = getToken();
  const user  = getUser();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    const roleMap = {
      ADMINISTRATOR:      "/admin/dashboard",
      DISPATCHER:         "/dispatcher/dashboard",
      FLEET_MANAGER:      "/fleet/dashboard",
      DRIVER:             "/driver/dashboard",
      OPERATIONS_MANAGER: "/ops/dashboard",
      COMPLIANCE_OFFICER: "/compliance/dashboard",
      PASSENGER:          "/passenger/dashboard",
    };
    return <Navigate to={roleMap[user?.role] || "/login"} replace />;
  }

  return children;
};

export default ProtectedRoute;