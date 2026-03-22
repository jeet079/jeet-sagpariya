import React from "react";
import { Navigate } from "react-router-dom";
import { getHomeRoute, getStoredRole, isAuthenticated } from "../utils/auth";

export default function PrivateRoutes({ children, role }) {
  const loginType = getStoredRole();

  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  if (role && role !== loginType) {
    return <Navigate to={getHomeRoute(loginType)} replace />;
  }

  return children;
}
