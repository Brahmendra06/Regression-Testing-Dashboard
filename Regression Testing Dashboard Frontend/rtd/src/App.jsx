import React, { useState } from "react";
import LoginSignup from "./components/LoginSignup";
import FacultyDashboard from "./components/FacultyDashboard";
import StudentDashboard from "./components/StudentDashboard";

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user"))
  );

  const handleLogin = (userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!user) return <LoginSignup onLogin={handleLogin} />;

  if (user.role === "FACULTY")
    return <FacultyDashboard user={user} onLogout={logout} />;

  if (user.role === "STUDENT")
    return <StudentDashboard user={user} onLogout={logout} />;

  return <div>Invalid Role</div>;
}

export default App;