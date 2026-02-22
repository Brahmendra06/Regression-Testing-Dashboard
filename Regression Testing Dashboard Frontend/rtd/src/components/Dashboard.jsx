import React, { useEffect, useMemo, useState } from "react";
import { Doughnut, Bar } from "react-chartjs-2";
import {
  Chart,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from "chart.js";

Chart.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

const STUDENT_API = "http://localhost:8081/api/students";
const USER_API = "http://localhost:8081/api/auth/all";

const Dashboard = ({ user, onLogout }) => {
  const [data, setData] = useState([]);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    name: "",
    department: "",
    marks: "",
    semester: "Sem 1"
  });

  // Chart color palettes
  const chartColors = {
    departmentColors: [
      '#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', 
      '#06b6d4', '#ec4899', '#14b8a6', '#f97316', '#6b7280'
    ],
    semesterColors: [
      '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899',
      '#06b6d4', '#ef4444', '#14b8a6', '#f97316', '#6b7280'
    ],
    marksColors: [
      '#ef4444', // 0-40 - Red
      '#f59e0b', // 41-60 - Orange
      '#fbbf24', // 61-75 - Yellow
      '#34d399', // 76-90 - Light Green
      '#10b981'  // 91-100 - Green
    ]
  };

  // ================= LOAD DATA =================
  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch(STUDENT_API);
      const json = await res.json();
      setData(json);

      if (user?.role === "FACULTY") {
        const usersRes = await fetch(USER_API);
        const usersJson = await usersRes.json();
        setUsers(usersJson);
      }
      setError("");
    } catch (err) {
      setError("Backend not reachable");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const id = setInterval(loadData, 30000);
    return () => clearInterval(id);
  }, []);

  // ================= GRADE =================
  const getGrade = (m) => {
    if (m >= 90) return { letter: "A", color: "#10b981" };
    if (m >= 75) return { letter: "B", color: "#3b82f6" };
    if (m >= 60) return { letter: "C", color: "#f59e0b" };
    if (m >= 40) return { letter: "D", color: "#8b5cf6" };
    return { letter: "F", color: "#ef4444" };
  };

  // ================= FORM =================
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (!form.name.trim()) return "Name required";
    if (!form.department.trim()) return "Department required";
    if (form.marks === "") return "Marks required";
    if (form.marks < 0 || form.marks > 100) return "Marks must be 0–100";
    return "";
  };

  const addStudent = async () => {
    const msg = validate();
    if (msg) return alert(msg);

    await fetch(STUDENT_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, marks: Number(form.marks) })
    });

    setForm({ name: "", department: "", marks: "", semester: "Sem 1" });
    loadData();
  };

  const deleteStudent = async (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      await fetch(`${STUDENT_API}/${id}`, { method: "DELETE" });
      loadData();
    }
  };

  const startEdit = (s) => setEditing({ ...s });

  const saveEdit = async () => {
    await fetch(`${STUDENT_API}/${editing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing)
    });
    setEditing(null);
    loadData();
  };

  // ================= FILTER =================
  const semesters = useMemo(() => {
    const set = new Set(data.map(d => d.semester));
    return ["All", ...Array.from(set)];
  }, [data]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return data.filter(s => {
      const matchSearch =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.department?.toLowerCase().includes(q);
      const matchSemester =
        semesterFilter === "All" || s.semester === semesterFilter;
      return matchSearch && matchSemester;
    });
  }, [data, search, semesterFilter]);

  // ================= KPI =================
  const total = data.length;
  const avgMarks = total === 0 ? 0 : Math.round(data.reduce((a, b) => a + (b.marks || 0), 0) / total);
  const passRate = data.length ? Math.round((data.filter(s => s.marks >= 40).length / data.length) * 100) : 0;
  const topPerformers = data.filter(s => s.marks >= 90).length;

  // ================= CHART DATA =================
  const deptCounts = useMemo(() => {
    const map = {};
    data.forEach(s => {
      map[s.department] = (map[s.department] || 0) + 1;
    });
    return map;
  }, [data]);

  const semesterCounts = useMemo(() => {
    const map = {};
    data.forEach(s => {
      map[s.semester] = (map[s.semester] || 0) + 1;
    });
    return map;
  }, [data]);

  const marksBuckets = useMemo(() => {
    const bucket = { "0-40": 0, "41-60": 0, "61-75": 0, "76-90": 0, "91-100": 0 };
    data.forEach(s => {
      const m = s.marks || 0;
      if (m <= 40) bucket["0-40"]++;
      else if (m <= 60) bucket["41-60"]++;
      else if (m <= 75) bucket["61-75"]++;
      else if (m <= 90) bucket["76-90"]++;
      else bucket["91-100"]++;
    });
    return bucket;
  }, [data]);

  // Chart options
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { 
          color: '#e2e8f0', 
          font: { size: 11 },
          boxWidth: 12,
          padding: 8
        },
        position: 'bottom'
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleColor: '#e2e8f0',
        bodyColor: '#94a3b8',
        borderColor: '#334155',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        grid: { color: '#334155' },
        ticks: { color: '#e2e8f0', stepSize: 1 },
        beginAtZero: true
      },
      x: {
        grid: { display: false },
        ticks: { color: '#e2e8f0' }
      }
    }
  };

  const doughnutOptions = {
    ...chartOptions,
    cutout: '65%',
    plugins: {
      ...chartOptions.plugins,
      legend: {
        ...chartOptions.plugins.legend,
        position: 'right'
      }
    }
  };

  // ================= LOADING STATE =================
  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Loading dashboard...</p>
      </div>
    );
  }
  
  // ================= ERROR STATE =================
  if (error) {
    return (
      <div style={styles.errorContainer}>
        <span style={styles.errorIcon}>⚠️</span>
        <p style={styles.errorText}>{error}</p>
        <button onClick={loadData} style={styles.retryBtn}>Retry</button>
      </div>
    );
  }

  // ================= MAIN RENDER =================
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
          
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
          
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
          
          @keyframes slideIn {
            from { transform: translateY(-20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
          
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.5; }
          }
        `}
      </style>

      {/* Header with User Info */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.headerIcon}>🎓</span>
          <h1 style={styles.headerTitle}>Faculty Dashboard</h1>
        </div>
        <div style={styles.userInfo}>
          <div style={styles.userAvatar}>
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div style={styles.userDetails}>
            <span style={styles.userName}>{user?.username}</span>
            <span style={styles.userRole}>{user?.role}</span>
          </div>
          <button style={styles.logoutBtn} onClick={onLogout}>
            <span style={styles.logoutIcon}>🚪</span>
            Logout
          </button>
        </div>
      </div>

      {/* Welcome Banner */}
      <div style={styles.welcomeBanner}>
        <div style={styles.welcomeText}>
          <h2 style={styles.welcomeTitle}>Welcome back, {user?.username}! 👋</h2>
          <p style={styles.welcomeSubtitle}>Here's what's happening with your students today.</p>
        </div>
        <div style={styles.dateTime}>
          {new Date().toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
      </div>

      {/* KPI Cards */}
      <div style={styles.kpiGrid}>
        <div style={styles.kpiCard}>
          <div style={{ ...styles.kpiIcon, background: 'rgba(59, 130, 246, 0.1)' }}>
            👥
          </div>
          <div style={styles.kpiContent}>
            <span style={styles.kpiLabel}>Total Students</span>
            <span style={styles.kpiValue}>{total}</span>
            <span style={styles.kpiTrend}>Active students</span>
          </div>
        </div>
        
        <div style={styles.kpiCard}>
          <div style={{ ...styles.kpiIcon, background: 'rgba(16, 185, 129, 0.1)' }}>
            📊
          </div>
          <div style={styles.kpiContent}>
            <span style={styles.kpiLabel}>Average Marks</span>
            <span style={styles.kpiValue}>{avgMarks}%</span>
            <span style={styles.kpiTrend}>Class average</span>
          </div>
        </div>
        
        <div style={styles.kpiCard}>
          <div style={{ ...styles.kpiIcon, background: 'rgba(139, 92, 246, 0.1)' }}>
            🎯
          </div>
          <div style={styles.kpiContent}>
            <span style={styles.kpiLabel}>Pass Rate</span>
            <span style={styles.kpiValue}>{passRate}%</span>
            <span style={styles.kpiTrend}>Above 40% marks</span>
          </div>
        </div>
        
        <div style={styles.kpiCard}>
          <div style={{ ...styles.kpiIcon, background: 'rgba(245, 158, 11, 0.1)' }}>
            ⭐
          </div>
          <div style={styles.kpiContent}>
            <span style={styles.kpiLabel}>Top Performers</span>
            <span style={styles.kpiValue}>{topPerformers}</span>
            <span style={styles.kpiTrend}>Students with A grade</span>
          </div>
        </div>
      </div>

      {/* Add Student Form */}
      <div style={styles.formCard}>
        <h3 style={styles.formTitle}>
          <span style={styles.formTitleIcon}>➕</span>
          Add New Student
        </h3>
        <div style={styles.formGrid}>
          <input 
            style={styles.formInput}
            name="name" 
            placeholder="Full Name" 
            value={form.name} 
            onChange={handleChange} 
          />
          <input 
            style={styles.formInput}
            name="department" 
            placeholder="Department" 
            value={form.department} 
            onChange={handleChange} 
          />
          <input 
            style={styles.formInput}
            name="marks" 
            placeholder="Marks (0-100)" 
            type="number"
            min="0"
            max="100"
            value={form.marks} 
            onChange={handleChange} 
          />
          <select 
            style={styles.formSelect}
            name="semester" 
            value={form.semester} 
            onChange={handleChange}
          >
            <option value="Sem 1">Semester 1</option>
            <option value="Sem 2">Semester 2</option>
            <option value="Sem 3">Semester 3</option>
            <option value="Sem 4">Semester 4</option>
            <option value="Sem 5">Semester 5</option>
            <option value="Sem 6">Semester 6</option>
            <option value="Sem 7">Semester 7</option>
            <option value="Sem 8">Semester 8</option>
          </select>
          <button style={styles.btnPrimary} onClick={addStudent}>
            <span style={styles.btnIcon}>➕</span>
            Add Student
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={styles.filtersSection}>
        <div style={styles.searchBox}>
          <span style={styles.searchIcon}>🔍</span>
          <input
            style={styles.searchInput}
            placeholder="Search by name or department..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select 
          style={styles.filterSelect}
          value={semesterFilter} 
          onChange={e => setSemesterFilter(e.target.value)}
        >
          {semesters.map(s => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <div style={styles.filterBadge}>
          {filtered.length} records found
        </div>
      </div>

      {/* Charts */}
      <div style={styles.chartsGrid}>
        {/* Department Distribution Chart */}
        <div style={styles.chartCard}>
          <h4 style={styles.chartTitle}>
            <span style={styles.chartIcon}>📊</span>
            Department Distribution
          </h4>
          <div style={styles.chartContainer}>
            {Object.keys(deptCounts).length > 0 ? (
              <Bar 
                data={{ 
                  labels: Object.keys(deptCounts), 
                  datasets: [{ 
                    label: "Number of Students", 
                    data: Object.values(deptCounts),
                    backgroundColor: chartColors.departmentColors.slice(0, Object.keys(deptCounts).length),
                    borderRadius: 8,
                    barPercentage: 0.7,
                    categoryPercentage: 0.8
                  }] 
                }} 
                options={{
                  ...chartOptions,
                  plugins: {
                    ...chartOptions.plugins,
                    tooltip: {
                      callbacks: {
                        label: (context) => `${context.raw} student${context.raw !== 1 ? 's' : ''}`
                      }
                    }
                  }
                }}
              />
            ) : (
              <div style={styles.noChartData}>No department data available</div>
            )}
          </div>
        </div>
        
        {/* Semester Distribution Chart */}
        <div style={styles.chartCard}>
          <h4 style={styles.chartTitle}>
            <span style={styles.chartIcon}>🍩</span>
            Semester Distribution
          </h4>
          <div style={styles.chartContainer}>
            {Object.keys(semesterCounts).length > 0 ? (
              <Doughnut 
                data={{ 
                  labels: Object.keys(semesterCounts), 
                  datasets: [{ 
                    data: Object.values(semesterCounts),
                    backgroundColor: chartColors.semesterColors.slice(0, Object.keys(semesterCounts).length),
                    borderWidth: 0,
                    hoverOffset: 4
                  }] 
                }} 
                options={{
                  ...doughnutOptions,
                  plugins: {
                    ...doughnutOptions.plugins,
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          const total = context.dataset.data.reduce((a, b) => a + b, 0);
                          const percentage = Math.round((context.raw / total) * 100);
                          return `${context.label}: ${context.raw} students (${percentage}%)`;
                        }
                      }
                    }
                  }
                }}
              />
            ) : (
              <div style={styles.noChartData}>No semester data available</div>
            )}
          </div>
        </div>
        
        {/* Marks Distribution Chart */}
        <div style={styles.chartCard}>
          <h4 style={styles.chartTitle}>
            <span style={styles.chartIcon}>📈</span>
            Marks Distribution
          </h4>
          <div style={styles.chartContainer}>
            {Object.values(marksBuckets).some(v => v > 0) ? (
              <Bar 
                data={{ 
                  labels: Object.keys(marksBuckets), 
                  datasets: [{ 
                    label: "Number of Students", 
                    data: Object.values(marksBuckets),
                    backgroundColor: chartColors.marksColors,
                    borderRadius: 8,
                    barPercentage: 0.7,
                    categoryPercentage: 0.8
                  }] 
                }} 
                options={{
                  ...chartOptions,
                  plugins: {
                    ...chartOptions.plugins,
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          const range = context.label;
                          return `${context.raw} student${context.raw !== 1 ? 's' : ''} in range ${range}`;
                        }
                      }
                    }
                  }
                }}
              />
            ) : (
              <div style={styles.noChartData}>No marks data available</div>
            )}
          </div>
        </div>
      </div>

      {/* Student Records Table */}
      <div style={styles.tableSection}>
        <h3 style={styles.sectionTitle}>
          <span style={styles.sectionIcon}>📋</span>
          Student Records
          <span style={styles.recordCount}>{filtered.length} records</span>
        </h3>
        <div style={styles.tableContainer}>
          <table style={styles.studentsTable}>
            <thead>
              <tr>
                <th style={styles.tableHeader}>Student Name</th>
                <th style={styles.tableHeader}>Department</th>
                <th style={styles.tableHeader}>Marks</th>
                <th style={styles.tableHeader}>Grade</th>
                <th style={styles.tableHeader}>Semester</th>
                <th style={styles.tableHeader}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" style={styles.noData}>No students found</td>
                </tr>
              ) : (
                filtered.map(s => {
                  const grade = getGrade(s.marks);
                  return (
                    <tr key={s.id} style={styles.tableRow}>
                      <td style={styles.tableCell}>
                        <div style={styles.studentInfo}>
                          <div style={styles.studentAvatar}>
                            {s.name?.charAt(0).toUpperCase()}
                          </div>
                          <span style={styles.studentName}>{s.name}</span>
                        </div>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={styles.departmentBadge}>{s.department}</span>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={styles.marksBadge}>{s.marks}%</span>
                      </td>
                      <td style={styles.tableCell}>
                        <span 
                          style={{
                            ...styles.gradeBadge,
                            backgroundColor: grade.color
                          }}
                        >
                          {grade.letter}
                        </span>
                      </td>
                      <td style={styles.tableCell}>
                        <span style={styles.semesterBadge}>{s.semester}</span>
                      </td>
                      <td style={styles.tableCell}>
                        <div style={styles.actionsCell}>
                          <button 
                            style={styles.btnEdit}
                            onClick={() => startEdit(s)}
                            title="Edit Student"
                          >
                            ✏️
                          </button>
                          <button 
                            style={styles.btnDelete}
                            onClick={() => deleteStudent(s.id)}
                            title="Delete Student"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registered Users Table (Faculty Only) */}
      {user?.role === "FACULTY" && (
        <div style={styles.tableSection}>
          <h3 style={styles.sectionTitle}>
            <span style={styles.sectionIcon}>👥</span>
            Registered Users
            <span style={styles.recordCount}>{users.length} users</span>
          </h3>
          <div style={styles.tableContainer}>
            <table style={styles.studentsTable}>
              <thead>
                <tr>
                  <th style={styles.tableHeader}>ID</th>
                  <th style={styles.tableHeader}>Username</th>
                  <th style={styles.tableHeader}>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={styles.tableRow}>
                    <td style={styles.tableCell}>
                      <span style={styles.idBadge}>#{u.id}</span>
                    </td>
                    <td style={styles.tableCell}>
                      <div style={styles.userInfo}>
                        <div style={styles.userAvatarSmall}>
                          {u.username?.charAt(0).toUpperCase()}
                        </div>
                        <span>{u.username}</span>
                      </div>
                    </td>
                    <td style={styles.tableCell}>
                      <span style={{
                        ...styles.roleBadge,
                        backgroundColor: u.role === 'FACULTY' ? '#3b82f6' : '#8b5cf6'
                      }}>
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <h3 style={styles.modalTitle}>
              <span style={styles.modalIcon}>✏️</span>
              Edit Student
            </h3>
            <input 
              style={styles.modalInput}
              value={editing.name} 
              onChange={e => setEditing({ ...editing, name: e.target.value })} 
              placeholder="Full Name"
            />
            <input 
              style={styles.modalInput}
              value={editing.department} 
              onChange={e => setEditing({ ...editing, department: e.target.value })} 
              placeholder="Department"
            />
            <input 
              style={styles.modalInput}
              type="number"
              min="0"
              max="100"
              value={editing.marks} 
              onChange={e => setEditing({ ...editing, marks: Number(e.target.value) })} 
              placeholder="Marks (0-100)"
            />
            <select 
              style={styles.modalSelect}
              value={editing.semester} 
              onChange={e => setEditing({ ...editing, semester: e.target.value })}
            >
              <option value="Sem 1">Semester 1</option>
              <option value="Sem 2">Semester 2</option>
              <option value="Sem 3">Semester 3</option>
              <option value="Sem 4">Semester 4</option>
              <option value="Sem 5">Semester 5</option>
              <option value="Sem 6">Semester 6</option>
              <option value="Sem 7">Semester 7</option>
              <option value="Sem 8">Semester 8</option>
            </select>
            <div style={styles.modalActions}>
              <button style={styles.btnSave} onClick={saveEdit}>
                Save Changes
              </button>
              <button style={styles.btnCancel} onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ================= STYLES =================
const styles = {
  container: {
    minHeight: "100vh",
    background: "linear-gradient(135deg, #0a0f1e 0%, #1a1f2f 100%)",
    padding: "2rem",
    color: "#e2e8f0",
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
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
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)"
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
    gap: "0.75rem"
  },
  headerIcon: {
    fontSize: "2rem"
  },
  headerTitle: {
    fontSize: "1.8rem",
    fontWeight: "700",
    background: "linear-gradient(135deg, #60a5fa, #a78bfa)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    margin: 0
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    background: "rgba(45, 55, 72, 0.5)",
    padding: "0.5rem 1rem",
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
  userDetails: {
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
    transition: "all 0.3s"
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
  dateTime: {
    padding: "0.75rem 1.5rem",
    background: "rgba(45, 55, 72, 0.5)",
    borderRadius: "10px",
    fontSize: "0.95rem",
    color: "#94a3b8",
    border: "1px solid rgba(255, 255, 255, 0.1)"
  },

  // KPI Cards
  kpiGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "1.5rem",
    marginBottom: "2rem"
  },
  kpiCard: {
    background: "rgba(26, 31, 47, 0.8)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "16px",
    padding: "1.5rem",
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    transition: "all 0.3s",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)"
  },
  kpiIcon: {
    width: "60px",
    height: "60px",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.8rem"
  },
  kpiContent: {
    flex: 1
  },
  kpiLabel: {
    display: "block",
    color: "#94a3b8",
    fontSize: "0.9rem",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: "0.25rem"
  },
  kpiValue: {
    display: "block",
    fontSize: "2rem",
    fontWeight: "700",
    color: "#e2e8f0",
    lineHeight: 1.2,
    marginBottom: "0.25rem"
  },
  kpiTrend: {
    display: "block",
    fontSize: "0.8rem",
    color: "#64748b"
  },

  // Form Card
  formCard: {
    background: "rgba(26, 31, 47, 0.8)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "16px",
    padding: "1.5rem",
    marginBottom: "2rem",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)"
  },
  formTitle: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "#e2e8f0",
    marginBottom: "1.5rem",
    fontSize: "1.25rem",
    fontWeight: "600"
  },
  formTitleIcon: {
    fontSize: "1.3rem"
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "1rem"
  },
  formInput: {
    background: "#2d3748",
    border: "1px solid #4a5568",
    color: "#e2e8f0",
    padding: "0.9rem 1rem",
    borderRadius: "12px",
    fontSize: "0.95rem",
    outline: "none",
    transition: "all 0.3s"
  },
  formSelect: {
    background: "#2d3748",
    border: "1px solid #4a5568",
    color: "#e2e8f0",
    padding: "0.9rem 1rem",
    borderRadius: "12px",
    fontSize: "0.95rem",
    outline: "none",
    cursor: "pointer"
  },
  btnPrimary: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.5rem",
    background: "linear-gradient(135deg, #3b82f6, #2563eb)",
    color: "white",
    border: "none",
    padding: "0.9rem",
    borderRadius: "12px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s",
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)"
  },
  btnIcon: {
    fontSize: "1.1rem"
  },

  // Filters
  filtersSection: {
    display: "flex",
    gap: "1rem",
    marginBottom: "2rem",
    flexWrap: "wrap",
    alignItems: "center"
  },
  searchBox: {
    flex: "1",
    position: "relative",
    minWidth: "280px"
  },
  searchIcon: {
    position: "absolute",
    left: "1rem",
    top: "50%",
    transform: "translateY(-50%)",
    color: "#718096",
    fontSize: "1.1rem"
  },
  searchInput: {
    width: "100%",
    background: "#2d3748",
    border: "1px solid #4a5568",
    color: "#e2e8f0",
    padding: "0.9rem 1rem 0.9rem 2.8rem",
    borderRadius: "12px",
    fontSize: "0.95rem",
    outline: "none"
  },
  filterSelect: {
    background: "#2d3748",
    border: "1px solid #4a5568",
    color: "#e2e8f0",
    padding: "0.9rem 2.5rem 0.9rem 1rem",
    borderRadius: "12px",
    fontSize: "0.95rem",
    cursor: "pointer",
    minWidth: "180px",
    outline: "none"
  },
  filterBadge: {
    background: "#2d3748",
    padding: "0.5rem 1rem",
    borderRadius: "20px",
    fontSize: "0.9rem",
    color: "#94a3b8",
    border: "1px solid #4a5568"
  },

  // Charts
  chartsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
    gap: "1.5rem",
    marginBottom: "2rem"
  },
  chartCard: {
    background: "rgba(26, 31, 47, 0.8)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "16px",
    padding: "1.5rem",
    transition: "all 0.3s",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)"
  },
  chartTitle: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "#e2e8f0",
    marginBottom: "1rem",
    fontSize: "1rem",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: "0.05em"
  },
  chartIcon: {
    fontSize: "1.2rem"
  },
  chartContainer: {
    height: "280px",
    position: "relative"
  },
  noChartData: {
    height: "280px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#718096",
    fontSize: "0.95rem",
    background: "#2d3748",
    borderRadius: "12px"
  },

  // Table Section
  tableSection: {
    background: "rgba(26, 31, 47, 0.8)",
    backdropFilter: "blur(10px)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "16px",
    padding: "1.5rem",
    marginBottom: "2rem",
    boxShadow: "0 4px 20px rgba(0, 0, 0, 0.2)"
  },
  sectionTitle: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "#e2e8f0",
    marginBottom: "1.5rem",
    fontSize: "1.25rem",
    fontWeight: "600"
  },
  sectionIcon: {
    fontSize: "1.3rem"
  },
  recordCount: {
    marginLeft: "auto",
    fontSize: "0.9rem",
    color: "#94a3b8",
    background: "#2d3748",
    padding: "0.3rem 0.8rem",
    borderRadius: "20px",
    fontWeight: "normal"
  },
  tableContainer: {
    overflowX: "auto",
    borderRadius: "12px"
  },
  studentsTable: {
    width: "100%",
    borderCollapse: "collapse",
    color: "#e2e8f0"
  },
  tableHeader: {
    background: "#2d3748",
    color: "#94a3b8",
    fontWeight: "600",
    textTransform: "uppercase",
    fontSize: "0.75rem",
    letterSpacing: "0.05em",
    padding: "1rem",
    textAlign: "left",
    borderBottom: "2px solid #4a5568"
  },
  tableRow: {
    transition: "background 0.3s"
  },
  tableCell: {
    padding: "1rem",
    borderBottom: "1px solid #4a5568"
  },
  studentInfo: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem"
  },
  studentAvatar: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.9rem",
    fontWeight: "600",
    color: "white"
  },
  studentName: {
    fontWeight: "500",
    color: "#e2e8f0"
  },
  departmentBadge: {
    background: "#2d3748",
    padding: "0.3rem 0.8rem",
    borderRadius: "6px",
    fontSize: "0.85rem",
    border: "1px solid #4a5568"
  },
  marksBadge: {
    background: "#2d3748",
    padding: "0.3rem 0.8rem",
    borderRadius: "6px",
    fontSize: "0.85rem",
    border: "1px solid #4a5568",
    fontWeight: "500"
  },
  gradeBadge: {
    display: "inline-block",
    padding: "0.3rem 0.8rem",
    borderRadius: "6px",
    fontSize: "0.85rem",
    fontWeight: "600",
    color: "white",
    minWidth: "40px",
    textAlign: "center"
  },
  semesterBadge: {
    background: "#2d3748",
    padding: "0.3rem 0.8rem",
    borderRadius: "6px",
    fontSize: "0.85rem",
    border: "1px solid #4a5568"
  },
  noData: {
    textAlign: "center",
    color: "#94a3b8",
    padding: "3rem !important",
    fontStyle: "italic"
  },

  // Action Buttons
  actionsCell: {
    display: "flex",
    gap: "0.5rem"
  },
  btnEdit: {
    background: "none",
    border: "none",
    fontSize: "1.2rem",
    cursor: "pointer",
    padding: "0.5rem",
    borderRadius: "8px",
    transition: "all 0.3s",
    opacity: "0.7"
  },
  btnDelete: {
    background: "none",
    border: "none",
    fontSize: "1.2rem",
    cursor: "pointer",
    padding: "0.5rem",
    borderRadius: "8px",
    transition: "all 0.3s",
    opacity: "0.7"
  },

  // User Table Badges
  idBadge: {
    background: "#2d3748",
    padding: "0.3rem 0.8rem",
    borderRadius: "6px",
    fontSize: "0.85rem",
    border: "1px solid #4a5568",
    fontFamily: "monospace"
  },
  userInfo: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem"
  },
  userAvatarSmall: {
    width: "28px",
    height: "28px",
    borderRadius: "6px",
    background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "0.8rem",
    fontWeight: "600",
    color: "white"
  },
  roleBadge: {
    display: "inline-block",
    padding: "0.3rem 1rem",
    borderRadius: "20px",
    fontSize: "0.8rem",
    fontWeight: "600",
    color: "white",
    textTransform: "uppercase",
    letterSpacing: "0.05em"
  },

  // Modal
  modalOverlay: {
    position: "fixed",
    top: "0",
    left: "0",
    right: "0",
    bottom: "0",
    background: "rgba(0, 0, 0, 0.8)",
    backdropFilter: "blur(8px)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: "1000",
    animation: "fadeIn 0.3s ease-out"
  },
  modalContent: {
    background: "#1a1f2f",
    borderRadius: "20px",
    padding: "2rem",
    width: "90%",
    maxWidth: "500px",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    boxShadow: "0 20px 60px rgba(0, 0, 0, 0.5)",
    animation: "slideIn 0.3s ease-out"
  },
  modalTitle: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    color: "#e2e8f0",
    marginBottom: "1.5rem",
    fontSize: "1.5rem"
  },
  modalIcon: {
    fontSize: "1.5rem"
  },
  modalInput: {
    width: "100%",
    background: "#2d3748",
    border: "1px solid #4a5568",
    color: "#e2e8f0",
    padding: "0.9rem 1rem",
    borderRadius: "12px",
    marginBottom: "1rem",
    fontSize: "0.95rem",
    outline: "none"
  },
  modalSelect: {
    width: "100%",
    background: "#2d3748",
    border: "1px solid #4a5568",
    color: "#e2e8f0",
    padding: "0.9rem 1rem",
    borderRadius: "12px",
    marginBottom: "1rem",
    fontSize: "0.95rem",
    outline: "none",
    cursor: "pointer"
  },
  modalActions: {
    display: "flex",
    gap: "1rem",
    marginTop: "1.5rem"
  },
  btnSave: {
    flex: "1",
    padding: "0.9rem",
    borderRadius: "12px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s",
    border: "none",
    background: "linear-gradient(135deg, #3b82f6, #2563eb)",
    color: "white",
    boxShadow: "0 4px 12px rgba(59, 130, 246, 0.3)"
  },
  btnCancel: {
    flex: "1",
    padding: "0.9rem",
    borderRadius: "12px",
    fontWeight: "600",
    cursor: "pointer",
    transition: "all 0.3s",
    border: "none",
    background: "#4a5568",
    color: "#e2e8f0"
  }
};

// Add responsive styles
const responsiveStyles = `
  @media (max-width: 1200px) {
    .charts-grid {
      grid-template-columns: repeat(2, 1fr) !important;
    }
  }
  
  @media (max-width: 768px) {
    .dashboard-container {
      padding: 1rem !important;
    }
    
    h1 {
      font-size: 1.5rem !important;
    }
    
    .kpi-grid {
      grid-template-columns: 1fr !important;
    }
    
    .charts-grid {
      grid-template-columns: 1fr !important;
    }
    
    .form-grid {
      grid-template-columns: 1fr !important;
    }
    
    .filters-section {
      flex-direction: column !important;
    }
    
    .search-box {
      width: 100% !important;
    }
    
    .filter-select {
      width: 100% !important;
    }
    
    .header {
      flex-direction: column !important;
      gap: 1rem !important;
    }
    
    .user-info {
      width: 100% !important;
      justify-content: space-between !important;
    }
    
    .welcome-banner {
      flex-direction: column !important;
      text-align: center !important;
      gap: 1rem !important;
    }
    
    .actions-cell {
      flex-direction: column !important;
    }
    
    .table-container {
      overflow-x: auto !important;
    }
    
    .students-table {
      min-width: 800px !important;
    }
  }
  
  @media (max-width: 480px) {
    .kpi-card {
      padding: 1rem !important;
    }
    
    .kpi-value {
      font-size: 1.5rem !important;
    }
    
    .modal-content {
      padding: 1.5rem !important;
    }
    
    .modal-actions {
      flex-direction: column !important;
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
  
  input[type="number"]::-webkit-inner-spin-button,
  input[type="number"]::-webkit-outer-spin-button {
    opacity: 0.5;
  }
  
  input:focus, select:focus, button:focus {
    outline: none;
  }
  
  tr:hover {
    background: rgba(45, 55, 72, 0.5) !important;
  }
  
  button:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }
`;

// Add responsive styles to the document
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = responsiveStyles;
  document.head.appendChild(style);
}

export default Dashboard;