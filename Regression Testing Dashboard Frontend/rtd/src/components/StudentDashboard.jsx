import React, { useEffect, useState } from "react";

const API = "http://localhost:8081/api/students";

const StudentDashboard = ({ user, onLogout }) => {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        setLoading(true);
        const res = await fetch(API);
        const data = await res.json();
        const myData = data.find(
          s => s.name.toLowerCase() === user.username.toLowerCase()
        );
        setRecord(myData);
        setError("");
      } catch (err) {
        setError("Failed to load your records");
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [user.username]);

  const getGrade = (m) => {
    if (m >= 90) return { letter: "A", color: "#10b981", description: "Excellent" };
    if (m >= 75) return { letter: "B", color: "#3b82f6", description: "Very Good" };
    if (m >= 60) return { letter: "C", color: "#f59e0b", description: "Good" };
    if (m >= 40) return { letter: "D", color: "#8b5cf6", description: "Pass" };
    return { letter: "F", color: "#ef4444", description: "Needs Improvement" };
  };

  // Get current date and time
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const currentTime = new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <span style={styles.errorIcon}>⚠️</span>
        <p style={styles.errorText}>{error}</p>
        <button style={styles.retryBtn} onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Global Styles */}
      <style>
        {`
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
              'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-10px); }
          }
          
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.7; }
          }
          
          @keyframes gradient {
            0% { background-position: 0% 50%; }
            50% { background-position: 100% 50%; }
            100% { background-position: 0% 50%; }
          }
          
          @keyframes slideIn {
            from { transform: translateX(-20px); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
          }
        `}
      </style>

      {/* Animated Background */}
      <div style={styles.background}>
        <div style={styles.gradientOverlay}></div>
        <div style={styles.shape1}></div>
        <div style={styles.shape2}></div>
        <div style={styles.shape3}></div>
      </div>

      {/* Main Content */}
      <div style={styles.content}>
        {/* Header */}
        <header style={styles.header}>
          <div style={styles.headerLeft}>
            <div style={styles.logoWrapper}>
              <span style={styles.logo}>🎓</span>
            </div>
            <div style={styles.headerText}>
              <h1 style={styles.title}>Student Dashboard</h1>
              <p style={styles.subtitle}>View your academic progress</p>
            </div>
          </div>

          <div style={styles.userSection}>
            <div style={styles.dateTime}>
              <span style={styles.dateIcon}>📅</span>
              <span style={styles.date}>{currentDate}</span>
              <span style={styles.timeIcon}>⏰</span>
              <span style={styles.time}>{currentTime}</span>
            </div>
            <div style={styles.userCard}>
              <div style={styles.userAvatar}>
                {user?.username?.charAt(0).toUpperCase()}
              </div>
              <div style={styles.userInfo}>
                <span style={styles.userName}>{user?.username}</span>
                <span style={styles.userRole}>Student</span>
              </div>
              <button style={styles.logoutBtn} onClick={onLogout}>
                <span style={styles.logoutIcon}>🚪</span>
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Welcome Banner */}
        <div style={styles.welcomeBanner}>
          <div style={styles.welcomeText}>
            <h2 style={styles.welcomeTitle}>
              Welcome back, {user?.username}! 👋
            </h2>
            <p style={styles.welcomeSubtitle}>
              Here's your academic summary for the current semester
            </p>
          </div>
          <div style={styles.quoteCard}>
            <span style={styles.quoteIcon}>"</span>
            <p style={styles.quoteText}>Education is the passport to the future</p>
          </div>
        </div>

        {/* Main Card */}
        {record ? (
          <div style={styles.dashboardGrid}>
            {/* Profile Card */}
            <div style={styles.profileCard}>
              <div style={styles.profileHeader}>
                <div style={styles.profileAvatar}>
                  {record.name?.charAt(0).toUpperCase()}
                </div>
                <div style={styles.profileTitle}>
                  <h3 style={styles.profileName}>{record.name}</h3>
                  <span style={styles.profileDept}>{record.department}</span>
                </div>
              </div>
              
              <div style={styles.statsGrid}>
                <div style={styles.statItem}>
                  <span style={styles.statLabel}>Marks</span>
                  <span style={styles.statValue}>{record.marks}%</span>
                </div>
                <div style={styles.statItem}>
                  <span style={styles.statLabel}>Semester</span>
                  <span style={styles.statValue}>{record.semester}</span>
                </div>
              </div>

              <div style={styles.profileFooter}>
                <span style={styles.studentId}>ID: STU{record.id?.toString().padStart(4, '0')}</span>
              </div>
            </div>

            {/* Academic Card */}
            <div style={styles.academicCard}>
              <h3 style={styles.cardTitle}>
                <span style={styles.cardIcon}>📊</span>
                Academic Details
              </h3>

              <div style={styles.detailsGrid}>
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Full Name</span>
                  <span style={styles.detailValue}>{record.name}</span>
                </div>
                
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Department</span>
                  <span style={styles.detailValue}>
                    <span style={styles.departmentBadge}>{record.department}</span>
                  </span>
                </div>
                
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Current Semester</span>
                  <span style={styles.detailValue}>
                    <span style={styles.semesterBadge}>{record.semester}</span>
                  </span>
                </div>
                
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Marks Obtained</span>
                  <span style={styles.detailValue}>
                    <span style={styles.marksBadge}>{record.marks}%</span>
                  </span>
                </div>

                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Grade</span>
                  <span style={styles.detailValue}>
                    <span 
                      style={{
                        ...styles.gradeBadge,
                        backgroundColor: getGrade(record.marks).color
                      }}
                    >
                      {getGrade(record.marks).letter}
                    </span>
                    <span style={styles.gradeDesc}>
                      {getGrade(record.marks).description}
                    </span>
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div style={styles.progressSection}>
                <div style={styles.progressHeader}>
                  <span style={styles.progressLabel}>Overall Performance</span>
                  <span style={styles.progressPercent}>{record.marks}%</span>
                </div>
                <div style={styles.progressBar}>
                  <div 
                    style={{
                      ...styles.progressFill,
                      width: `${record.marks}%`,
                      backgroundColor: getGrade(record.marks).color
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div style={styles.noDataCard}>
            <div style={styles.noDataIcon}>📭</div>
            <h3 style={styles.noDataTitle}>No Record Found</h3>
            <p style={styles.noDataMessage}>
              We couldn't find any academic records associated with your account.
              Please contact the faculty for assistance.
            </p>
            <button style={styles.contactBtn}>
              Contact Support
            </button>
          </div>
        )}

        {/* Footer */}
        <footer style={styles.footer}>
          <p style={styles.footerText}>
            © {new Date().getFullYear()} Student Dashboard. All rights reserved.
          </p>
          <div style={styles.footerLinks}>
            <span style={styles.footerLink}>Privacy Policy</span>
            <span style={styles.footerLink}>Terms of Service</span>
            <span style={styles.footerLink}>Help Center</span>
          </div>
        </footer>
      </div>
    </div>
  );
};

const styles = {
  container: {
    position: "relative",
    minHeight: "100vh",
    background: "#0a0f1e",
    color: "#e2e8f0",
    overflow: "hidden"
  },

  // Animated Background
  background: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 0
  },
  gradientOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "radial-gradient(circle at 50% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%)",
    animation: "pulse 4s ease-in-out infinite"
  },
  shape1: {
    position: "absolute",
    top: "10%",
    left: "10%",
    width: "300px",
    height: "300px",
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    borderRadius: "50%",
    filter: "blur(100px)",
    opacity: 0.3,
    animation: "float 8s ease-in-out infinite"
  },
  shape2: {
    position: "absolute",
    bottom: "10%",
    right: "10%",
    width: "400px",
    height: "400px",
    background: "linear-gradient(135deg, #10b981, #3b82f6)",
    borderRadius: "50%",
    filter: "blur(120px)",
    opacity: 0.3,
    animation: "float 10s ease-in-out infinite reverse"
  },
  shape3: {
    position: "absolute",
    top: "50%",
    right: "20%",
    width: "200px",
    height: "200px",
    background: "linear-gradient(135deg, #f59e0b, #ef4444)",
    borderRadius: "50%",
    filter: "blur(80px)",
    opacity: 0.2,
    animation: "float 6s ease-in-out infinite"
  },

  // Content
  content: {
    position: "relative",
    zIndex: 1,
    maxWidth: "1400px",
    margin: "0 auto",
    padding: "2rem"
  },

  // Loading State
  loadingContainer: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "#0a0f1e",
    color: "#e2e8f0"
  },
  spinner: {
    width: "50px",
    height: "50px",
    border: "3px solid #2d3748",
    borderTopColor: "#3b82f6",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
    marginBottom: "1rem"
  },
  loadingText: {
    fontSize: "1.1rem",
    color: "#94a3b8"
  },

  // Error State
  errorContainer: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    background: "#0a0f1e",
    color: "#ef4444"
  },
  errorIcon: {
    fontSize: "3rem",
    marginBottom: "1rem",
    animation: "pulse 2s infinite"
  },
  errorText: {
    fontSize: "1.1rem",
    marginBottom: "1rem",
    color: "#e2e8f0"
  },
  retryBtn: {
    padding: "0.75rem 2rem",
    background: "linear-gradient(135deg, #3b82f6, #2563eb)",
    color: "white",
    border: "none",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "1rem",
    fontWeight: "600",
    transition: "all 0.3s",
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
    ":hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 16px rgba(59, 130, 246, 0.4)"
    }
  },

  // Header
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "2rem",
    padding: "1rem",
    background: "rgba(26, 31, 47, 0.8)",
    backdropFilter: "blur(10px)",
    borderRadius: "16px",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)"
  },
  headerLeft: {
    display: "flex",
    alignItems: "center",
    gap: "1rem"
  },
  logoWrapper: {
    width: "50px",
    height: "50px",
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    borderRadius: "12px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    animation: "float 3s ease-in-out infinite",
    boxShadow: "0 10px 30px -5px rgba(59, 130, 246, 0.5)"
  },
  logo: {
    fontSize: "1.8rem"
  },
  headerText: {
    display: "flex",
    flexDirection: "column"
  },
  title: {
    fontSize: "1.8rem",
    fontWeight: "700",
    background: "linear-gradient(135deg, #60a5fa, #a78bfa)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: 0
  },
  subtitle: {
    color: "#94a3b8",
    fontSize: "0.9rem"
  },

  // User Section
  userSection: {
    display: "flex",
    alignItems: "center",
    gap: "1.5rem"
  },
  dateTime: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.5rem 1rem",
    background: "rgba(45, 55, 72, 0.5)",
    borderRadius: "10px",
    fontSize: "0.9rem",
    color: "#94a3b8",
    border: "1px solid rgba(255, 255, 255, 0.1)"
  },
  dateIcon: {
    fontSize: "1rem"
  },
  date: {
    marginRight: "0.5rem"
  },
  timeIcon: {
    fontSize: "1rem",
    marginLeft: "0.5rem"
  },
  time: {},
  userCard: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    padding: "0.5rem 1rem",
    background: "rgba(45, 55, 72, 0.5)",
    borderRadius: "12px",
    border: "1px solid rgba(255, 255, 255, 0.1)"
  },
  userAvatar: {
    width: "40px",
    height: "40px",
    borderRadius: "10px",
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.2rem",
    fontWeight: "600",
    color: "white"
  },
  userInfo: {
    display: "flex",
    flexDirection: "column"
  },
  userName: {
    fontSize: "1rem",
    fontWeight: "600",
    color: "#e2e8f0"
  },
  userRole: {
    fontSize: "0.8rem",
    color: "#94a3b8"
  },
  logoutBtn: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    padding: "0.6rem 1.2rem",
    background: "rgba(239, 68, 68, 0.2)",
    color: "#ef4444",
    border: "1px solid rgba(239, 68, 68, 0.3)",
    borderRadius: "10px",
    cursor: "pointer",
    fontSize: "0.95rem",
    fontWeight: "500",
    transition: "all 0.3s",
    ":hover": {
      background: "#ef4444",
      color: "white",
      transform: "translateY(-2px)",
      boxShadow: "0 4px 12px rgba(239, 68, 68, 0.3)"
    }
  },
  logoutIcon: {
    fontSize: "1.1rem"
  },

  // Welcome Banner
  welcomeBanner: {
    background: "linear-gradient(135deg, rgba(59, 130, 246, 0.2), rgba(139, 92, 246, 0.2))",
    borderRadius: "16px",
    padding: "1.5rem 2rem",
    marginBottom: "2rem",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    backdropFilter: "blur(10px)"
  },
  welcomeText: {
    flex: 1
  },
  welcomeTitle: {
    fontSize: "1.5rem",
    fontWeight: "600",
    marginBottom: "0.5rem",
    color: "#e2e8f0"
  },
  welcomeSubtitle: {
    color: "#94a3b8",
    fontSize: "0.95rem"
  },
  quoteCard: {
    padding: "0.5rem 1.5rem",
    background: "rgba(45, 55, 72, 0.5)",
    borderRadius: "10px",
    position: "relative"
  },
  quoteIcon: {
    position: "absolute",
    top: "-0.5rem",
    left: "0.5rem",
    fontSize: "2rem",
    color: "#3b82f6",
    opacity: 0.5
  },
  quoteText: {
    color: "#94a3b8",
    fontStyle: "italic",
    fontSize: "0.95rem"
  },

  // Dashboard Grid
  dashboardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
    gap: "1.5rem",
    marginBottom: "2rem",
    animation: "fadeIn 0.6s ease-out"
  },

  // Profile Card
  profileCard: {
    background: "rgba(26, 31, 47, 0.8)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "16px",
    padding: "1.5rem",
    transition: "all 0.3s",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)",
    ":hover": {
      transform: "translateY(-4px)",
      boxShadow: "0 12px 30px rgba(0, 0, 0, 0.3)",
      borderColor: "#3b82f6"
    }
  },
  profileHeader: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    marginBottom: "1.5rem"
  },
  profileAvatar: {
    width: "60px",
    height: "60px",
    borderRadius: "16px",
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.8rem",
    fontWeight: "600",
    color: "white"
  },
  profileTitle: {
    flex: 1
  },
  profileName: {
    fontSize: "1.3rem",
    fontWeight: "600",
    color: "#e2e8f0",
    marginBottom: "0.25rem"
  },
  profileDept: {
    fontSize: "0.9rem",
    color: "#94a3b8"
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "1rem",
    marginBottom: "1.5rem",
    padding: "1rem",
    background: "rgba(45, 55, 72, 0.5)",
    borderRadius: "12px"
  },
  statItem: {
    textAlign: "center"
  },
  statLabel: {
    display: "block",
    fontSize: "0.8rem",
    color: "#94a3b8",
    marginBottom: "0.25rem"
  },
  statValue: {
    display: "block",
    fontSize: "1.5rem",
    fontWeight: "700",
    color: "#e2e8f0"
  },
  profileFooter: {
    borderTop: "1px solid #4a5568",
    paddingTop: "1rem"
  },
  studentId: {
    fontSize: "0.9rem",
    color: "#718096",
    fontFamily: "monospace"
  },

  // Academic Card
  academicCard: {
    background: "rgba(26, 31, 47, 0.8)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "16px",
    padding: "1.5rem",
    transition: "all 0.3s",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)",
    ":hover": {
      transform: "translateY(-4px)",
      boxShadow: "0 12px 30px rgba(0, 0, 0, 0.3)",
      borderColor: "#3b82f6"
    }
  },
  cardTitle: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "#e2e8f0",
    marginBottom: "1.5rem",
    fontSize: "1.2rem",
    fontWeight: "600"
  },
  cardIcon: {
    fontSize: "1.3rem"
  },
  detailsGrid: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    marginBottom: "1.5rem"
  },
  detailRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0.5rem 0",
    borderBottom: "1px solid #4a5568"
  },
  detailLabel: {
    color: "#94a3b8",
    fontSize: "0.95rem"
  },
  detailValue: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem"
  },
  departmentBadge: {
    background: "#2d3748",
    padding: "0.3rem 0.8rem",
    borderRadius: "6px",
    fontSize: "0.9rem",
    border: "1px solid #4a5568"
  },
  semesterBadge: {
    background: "#2d3748",
    padding: "0.3rem 0.8rem",
    borderRadius: "6px",
    fontSize: "0.9rem",
    border: "1px solid #4a5568"
  },
  marksBadge: {
    background: "#2d3748",
    padding: "0.3rem 0.8rem",
    borderRadius: "6px",
    fontSize: "0.9rem",
    fontWeight: "600",
    border: "1px solid #4a5568"
  },
  gradeBadge: {
    display: "inline-block",
    padding: "0.3rem 0.8rem",
    borderRadius: "6px",
    fontSize: "0.9rem",
    fontWeight: "600",
    color: "white",
    minWidth: "40px",
    textAlign: "center"
  },
  gradeDesc: {
    fontSize: "0.85rem",
    color: "#94a3b8"
  },

  // Progress Section
  progressSection: {
    marginTop: "1rem"
  },
  progressHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "0.5rem"
  },
  progressLabel: {
    fontSize: "0.9rem",
    color: "#94a3b8"
  },
  progressPercent: {
    fontSize: "1rem",
    fontWeight: "600",
    color: "#e2e8f0"
  },
  progressBar: {
    height: "10px",
    background: "#2d3748",
    borderRadius: "5px",
    overflow: "hidden"
  },
  progressFill: {
    height: "100%",
    borderRadius: "5px",
    transition: "width 1s ease-in-out",
    animation: "pulse 2s infinite"
  },

  // No Data Card
  noDataCard: {
    maxWidth: "500px",
    margin: "2rem auto",
    textAlign: "center",
    background: "rgba(26, 31, 47, 0.8)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "16px",
    padding: "3rem 2rem",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)",
    animation: "fadeIn 0.6s ease-out"
  },
  noDataIcon: {
    fontSize: "4rem",
    marginBottom: "1rem",
    animation: "float 3s ease-in-out infinite"
  },
  noDataTitle: {
    fontSize: "1.5rem",
    fontWeight: "600",
    color: "#e2e8f0",
    marginBottom: "1rem"
  },
  noDataMessage: {
    color: "#94a3b8",
    marginBottom: "2rem",
    lineHeight: 1.6
  },
  contactBtn: {
    padding: "0.75rem 2rem",
    background: "linear-gradient(135deg, #3b82f6, #2563eb)",
    color: "white",
    border: "none",
    borderRadius: "10px",
    fontSize: "1rem",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s",
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)",
    ":hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 6px 16px rgba(59, 130, 246, 0.4)"
    }
  },

  // Footer
  footer: {
    marginTop: "3rem",
    padding: "1.5rem",
    borderTop: "1px solid #4a5568",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    color: "#718096",
    fontSize: "0.9rem"
  },
  footerText: {},
  footerLinks: {
    display: "flex",
    gap: "2rem"
  },
  footerLink: {
    cursor: "pointer",
    transition: "color 0.3s",
    ":hover": {
      color: "#e2e8f0"
    }
  }
};

// Add responsive styles
const responsiveStyles = `
  @media (max-width: 1200px) {
    .dashboard-grid {
      grid-template-columns: repeat(2, 1fr) !important;
    }
  }
  
  @media (max-width: 768px) {
    .content {
      padding: 1rem !important;
    }
    
    .header {
      flex-direction: column !important;
      gap: 1rem !important;
    }
    
    .header-left {
      width: 100% !important;
    }
    
    .user-section {
      width: 100% !important;
      flex-direction: column !important;
      align-items: stretch !important;
    }
    
    .date-time {
      justify-content: center !important;
    }
    
    .user-card {
      justify-content: space-between !important;
    }
    
    .welcome-banner {
      flex-direction: column !important;
      text-align: center !important;
      gap: 1rem !important;
    }
    
    .dashboard-grid {
      grid-template-columns: 1fr !important;
    }
    
    .footer {
      flex-direction: column !important;
      gap: 1rem !important;
      text-align: center !important;
    }
    
    .footer-links {
      flex-wrap: wrap !important;
      justify-content: center !important;
      gap: 1rem !important;
    }
    
    .shape1, .shape2, .shape3 {
      display: none !important;
    }
  }
  
  @media (max-width: 480px) {
    .profile-header {
      flex-direction: column !important;
      text-align: center !important;
    }
    
    .detail-row {
      flex-direction: column !important;
      gap: 0.5rem !important;
      text-align: center !important;
    }
    
    .detail-value {
      justify-content: center !important;
    }
    
    .stats-grid {
      grid-template-columns: 1fr !important;
    }
    
    .no-data-card {
      padding: 2rem 1rem !important;
    }
  }
  
  ::-webkit-scrollbar {
    width: 10px;
    height: 10px;
  }
  
  ::-webkit-scrollbar-track {
    background: #1a1f2f;
  }
  
  ::-webkit-scrollbar-thumb {
    background: #4a5568;
    border-radius: 5px;
  }
  
  ::-webkit-scrollbar-thumb:hover {
    background: #718096;
  }
  
  button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }
  
  .profile-card:hover, .academic-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 30px rgba(0, 0, 0, 0.3);
    border-color: #3b82f6;
  }
`;

// Add responsive styles to the document
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = responsiveStyles;
  document.head.appendChild(style);
}

export default StudentDashboard;