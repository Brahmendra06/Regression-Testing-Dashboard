import React from "react";
import Dashboard from "./Dashboard";

const FacultyDashboard = ({ user, onLogout }) => {
  return (
    <Dashboard user={user} onLogout={onLogout} />
  );
};

export default FacultyDashboard;