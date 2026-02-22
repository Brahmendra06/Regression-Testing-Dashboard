import React, { useState } from "react";

const API = "http://localhost:8081/api/auth";

const LoginSignup = ({ onLogin }) => {
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    username: "",
    password: "",
    role: "STUDENT"
  });

  const handleChange = e =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async () => {
    setError("");

    const url =
      mode === "login" ? `${API}/login` : `${API}/signup`;

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      if (!res.ok) throw new Error("Request failed");

      const json = await res.json();

      if (mode === "login") {
        localStorage.setItem("user", JSON.stringify(json));
        onLogin(json);
      } else {
        alert("Signup successful. Please login.");
        setMode("login");
      }
    } catch {
      setError("Invalid credentials or server error");
    }
  };

  return (
    <div style={styles.container}>
      {/* Animated background elements */}
      <div style={styles.bgCircle1}></div>
      <div style={styles.bgCircle2}></div>
      <div style={styles.bgCircle3}></div>
      
      <div style={styles.card}>
        {/* Header with icon */}
        <div style={styles.header}>
          <div style={styles.logoContainer}>
            <span style={styles.logo}>🎓</span>
          </div>
          <h2 style={styles.title}>
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h2>
          <p style={styles.subtitle}>
            {mode === "login" 
              ? "Sign in to continue to dashboard" 
              : "Register to get started"}
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div style={styles.errorContainer}>
            <span style={styles.errorIcon}>⚠️</span>
            <span style={styles.errorText}>{error}</span>
          </div>
        )}

        {/* Form fields */}
        <div style={styles.formGroup}>
          <label style={styles.label}>
            <span style={styles.labelIcon}>👤</span>
            Username
          </label>
          <input
            style={styles.input}
            name="username"
            placeholder="Enter your username"
            value={form.username}
            onChange={handleChange}
          />
        </div>

        <div style={styles.formGroup}>
          <label style={styles.label}>
            <span style={styles.labelIcon}>🔒</span>
            Password
          </label>
          <input
            style={styles.input}
            type="password"
            name="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
          />
        </div>

        {mode === "signup" && (
          <div style={styles.formGroup}>
            <label style={styles.label}>
              <span style={styles.labelIcon}>👥</span>
              Role
            </label>
            <select 
              style={styles.select} 
              name="role" 
              value={form.role} 
              onChange={handleChange}
            >
              <option value="STUDENT">Student</option>
              <option value="FACULTY">Faculty</option>
            </select>
          </div>
        )}

        {/* Action button */}
        <button style={styles.button} onClick={submit}>
          <span style={styles.buttonIcon}>
            {mode === "login" ? "🔓" : "📝"}
          </span>
          {mode === "login" ? "Sign In" : "Create Account"}
        </button>

        {/* Toggle between login/signup */}
        <div style={styles.footer}>
          <p style={styles.footerText}>
            {mode === "login" 
              ? "Don't have an account?" 
              : "Already have an account?"}
          </p>
          <button
            style={styles.toggleButton}
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
          >
            {mode === "login" ? "Create Account" : "Sign In"}
          </button>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    position: "relative",
    overflow: "hidden",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
  },

  // Animated background circles
  bgCircle1: {
    position: "absolute",
    width: "300px",
    height: "300px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)",
    top: "-100px",
    left: "-100px",
    animation: "float 6s ease-in-out infinite"
  },
  bgCircle2: {
    position: "absolute",
    width: "400px",
    height: "400px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)",
    bottom: "-150px",
    right: "-150px",
    animation: "float 8s ease-in-out infinite reverse"
  },
  bgCircle3: {
    position: "absolute",
    width: "200px",
    height: "200px",
    borderRadius: "50%",
    background: "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    animation: "pulse 4s ease-in-out infinite"
  },

  // Main card
  card: {
    background: "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(10px)",
    padding: "40px",
    borderRadius: "20px",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)",
    width: "380px",
    position: "relative",
    zIndex: 10,
    animation: "slideUp 0.5s ease-out"
  },

  // Header section
  header: {
    textAlign: "center",
    marginBottom: "30px"
  },
  logoContainer: {
    width: "70px",
    height: "70px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 20px",
    boxShadow: "0 10px 20px rgba(102, 126, 234, 0.3)"
  },
  logo: {
    fontSize: "32px"
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#2d3748",
    marginBottom: "8px"
  },
  subtitle: {
    fontSize: "14px",
    color: "#718096",
    margin: 0
  },

  // Error message
  errorContainer: {
    background: "#fed7d7",
    border: "1px solid #fc8181",
    borderRadius: "10px",
    padding: "12px",
    marginBottom: "20px",
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },
  errorIcon: {
    fontSize: "16px"
  },
  errorText: {
    color: "#c53030",
    fontSize: "14px",
    fontWeight: "500"
  },

  // Form group
  formGroup: {
    marginBottom: "20px"
  },
  label: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    marginBottom: "8px",
    color: "#4a5568",
    fontSize: "14px",
    fontWeight: "600"
  },
  labelIcon: {
    fontSize: "16px"
  },

  // Input fields
  input: {
    width: "100%",
    padding: "12px 16px",
    fontSize: "15px",
    border: "2px solid #e2e8f0",
    borderRadius: "12px",
    outline: "none",
    transition: "all 0.3s ease",
    boxSizing: "border-box",
    background: "white",
    ":focus": {
      borderColor: "#667eea",
      boxShadow: "0 0 0 3px rgba(102, 126, 234, 0.1)"
    },
    "::placeholder": {
      color: "#a0aec0"
    }
  },

  // Select field
  select: {
    width: "100%",
    padding: "12px 16px",
    fontSize: "15px",
    border: "2px solid #e2e8f0",
    borderRadius: "12px",
    outline: "none",
    transition: "all 0.3s ease",
    background: "white",
    cursor: "pointer",
    color: "#2d3748",
    ":focus": {
      borderColor: "#667eea",
      boxShadow: "0 0 0 3px rgba(102, 126, 234, 0.1)"
    }
  },

  // Main button
  button: {
    width: "100%",
    padding: "14px",
    background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
    color: "white",
    border: "none",
    borderRadius: "12px",
    fontSize: "16px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s ease",
    marginTop: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    boxShadow: "0 4px 15px rgba(102, 126, 234, 0.4)",
    ":hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 8px 25px rgba(102, 126, 234, 0.5)"
    },
    ":active": {
      transform: "translateY(0)"
    }
  },
  buttonIcon: {
    fontSize: "18px"
  },

  // Footer section
  footer: {
    marginTop: "25px",
    textAlign: "center",
    borderTop: "1px solid #e2e8f0",
    paddingTop: "20px"
  },
  footerText: {
    color: "#718096",
    fontSize: "14px",
    marginBottom: "10px"
  },
  toggleButton: {
    background: "none",
    border: "none",
    color: "#667eea",
    fontSize: "14px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "color 0.3s ease",
    textDecoration: "underline",
    ":hover": {
      color: "#764ba2"
    }
  }
};

// Add keyframe animations
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes float {
    0%, 100% { transform: translateY(0px) rotate(0deg); }
    50% { transform: translateY(-20px) rotate(5deg); }
  }
  
  @keyframes pulse {
    0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.3; }
    50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.5; }
  }
  
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  input:focus, select:focus {
    outline: none;
    border-color: #667eea !important;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1) !important;
  }
  
  button {
    cursor: pointer;
  }
`;
document.head.appendChild(styleSheet);

export default LoginSignup;