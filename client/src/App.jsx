
import React, { useEffect, useMemo, useState } from "react";
import "./App.css";

// Backend API URL
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api/employees"
).replace(/\/+$/, "");

// Empty employee form
const emptyForm = {
  name: "",
  email: "",
  phone: "",
  department: "",
  designation: "",
  joiningDate: "",
};

function App() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  // Load employees from MongoDB
  const fetchEmployees = async () => {
    try {
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      setEmployees(
        Array.isArray(data)
          ? data
          : Array.isArray(data.employees)
            ? data.employees
            : []
      );
    } catch (err) {
      setError(
        "Unable to load employees. Please check your backend and MongoDB connection."
      );

      console.error("Employee loading error:", err);
    } finally {
      setLoading(false);
    }
  };

  // Initial employee loading
  useEffect(() => {
    fetchEmployees();
  }, []);

  // Department list
  const departments = useMemo(() => {
    return [
      "All",
      ...new Set(
        employees
          .map((employee) => employee.department)
          .filter(Boolean)
      ),
    ];
  }, [employees]);

  // Dashboard statistics
  const totalEmployees = employees.length;

  const departmentCount = new Set(
    employees.map((employee) => employee.department).filter(Boolean)
  ).size;

  // Search and department filtering
  const filteredEmployees = employees.filter((employee) => {
    const text = search.toLowerCase();

    const matchesSearch = [
      employee.name,
      employee.email,
      employee.phone,
      employee.department,
      employee.designation,
    ].some((value) =>
      String(value || "").toLowerCase().includes(text)
    );

    const matchesDepartment =
      departmentFilter === "All" ||
      employee.department === departmentFilter;

    return matchesSearch && matchesDepartment;
  });

  // Open Add Employee form
  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setMessage("");
  };

  // Open Edit Employee form
  const openEditForm = (employee) => {
    setEditingId(employee._id);

    setForm({
      name: employee.name || "",
      email: employee.email || "",
      phone: employee.phone || "",
      department: employee.department || "",
      designation: employee.designation || "",
      joiningDate: employee.joiningDate
        ? String(employee.joiningDate).slice(0, 10)
        : "",
    });

    setShowForm(true);
    setMessage("");
  };

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Add or Update Employee
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      const currentEditingId = editingId;

      const url = currentEditingId
        ? `${API_URL}/${currentEditingId}`
        : API_URL;

      const response = await fetch(url, {
        method: currentEditingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save employee."
        );
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await fetchEmployees();

      setMessage(
        currentEditingId
          ? "Employee updated successfully!"
          : "Employee added successfully!"
      );
    } catch (err) {
      setMessage(err.message);
      console.error("Employee save error:", err);
    } finally {
      setSaving(false);
    }
  };

  // Delete Employee
  const deleteEmployee = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to delete employee."
        );
      }

      setEmployees((previous) =>
        previous.filter((employee) => employee._id !== id)
      );

      setMessage("Employee deleted successfully!");
    } catch (err) {
      setMessage(err.message);
      console.error("Employee delete error:", err);
    }
  };

  // Format joining date
  const formatDate = (date) => {
    if (!date) return "—";

    const parsed = new Date(date);

    return Number.isNaN(parsed.getTime())
      ? "—"
      : parsed.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  // Employee initials
  const initials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?";

  return (
    <div className="app-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">E</div>
          <div>
            <h2>EmployEase</h2>
            <span>Management Portal</span>
          </div>
        </div>

        <div className="side-label">MAIN MENU</div>

        <nav className="navigation">
          <button className="nav-item active">
            <span>▦</span> Dashboard
          </button>

          <button
            className="nav-item"
            onClick={() => {
              document
                .getElementById("employee-section")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <span>♙</span> Employees
          </button>

          <button
            className="nav-item"
            onClick={() => setDepartmentFilter("All")}
          >
            <span>▤</span> Departments
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">?</div>
            <h4>Need assistance?</h4>
            <p>Manage your employee records easily.</p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">AD</div>
            <div>
              <strong>Administrator</strong>
              <span>Admin Account</span>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOP HEADER */}
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Welcome back! Here's what's happening today.</p>
          </div>

          <div className="topbar-right">
            <div className="today-date">
              {new Date().toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </div>

            <button className="profile-circle">AD</button>
          </div>
        </header>

        {/* WELCOME BANNER */}
        <section className="welcome-banner">
          <div>
            <span className="welcome-tag">
              EMPLOYEE MANAGEMENT
            </span>

            <h2>Manage your team, effortlessly.</h2>

            <p>
              Keep track of your employees and manage your
              workforce from one place.
            </p>

            <button
              onClick={openAddForm}
              className="banner-button"
            >
              + Add New Employee
            </button>
          </div>

          <div className="banner-decoration">
            <div className="decoration-circle">👥</div>
          </div>
        </section>

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon blue">♙</div>
              <span className="stat-caption">WORKFORCE</span>
            </div>
            <h2>{totalEmployees}</h2>
            <p>Total Employees</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon green">▤</div>
              <span className="stat-caption">ORGANIZATION</span>
            </div>
            <h2>{departmentCount}</h2>
            <p>Departments</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon orange">⌕</div>
              <span className="stat-caption">DIRECTORY</span>
            </div>
            <h2>{filteredEmployees.length}</h2>
            <p>Matching Employees</p>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <div className="stat-icon purple">✓</div>
              <span className="stat-caption">DATABASE</span>
            </div>
            <h2 className="connected-text">
              {loading ? "Checking..." : error ? "Offline" : "Connected"}
            </h2>
            <p>Employee Records</p>
          </div>

        </section>

        {/* EMPLOYEE TABLE */}
        <section
          className="employee-section"
          id="employee-section"
        >

          <div className="section-heading">
            <div>
              <h2>Employee Directory</h2>
              <p>
                View and manage your employee information.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={openAddForm}
            >
              + Add Employee
            </button>
          </div>

          {message && (
            <div className="message-box">
              {message}
            </div>
          )}

          {error && (
            <div className="error-box">
              {error}
              <button onClick={fetchEmployees}>
                Retry
              </button>
            </div>
          )}

          {/* SEARCH AND FILTER */}
          <div className="table-toolbar">

            <div className="search-box">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search name, email, department..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={departmentFilter}
              onChange={(e) =>
                setDepartmentFilter(e.target.value)
              }
            >
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department === "All"
                    ? "All Departments"
                    : department}
                </option>
              ))}
            </select>

            <button
              className="refresh-button"
              onClick={fetchEmployees}
              title="Refresh employee records"
            >
              ↻ Refresh
            </button>

          </div>

          {/* EMPLOYEE TABLE */}
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>EMPLOYEE</th>
                  <th>CONTACT</th>
                  <th>DEPARTMENT</th>
                  <th>DESIGNATION</th>
                  <th>JOINING DATE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      Loading employee records...
                    </td>
                  </tr>
                ) : filteredEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      {employees.length === 0
                        ? "No employees found. Add your first employee."
                        : "No matching employees found."}
                    </td>
                  </tr>
                ) : (
                  filteredEmployees.map((employee) => (
                    <tr key={employee._id}>

                      <td>
                        <div className="employee-name">
                          <div className="employee-avatar">
                            {initials(employee.name)}
                          </div>

                          <div>
                            <strong>{employee.name}</strong>
                            <span>{employee.designation}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="contact-info">
                          <span>{employee.email}</span>
                          <small>{employee.phone}</small>
                        </div>
                      </td>

                      <td>
                        <span className="department-badge">
                          {employee.department || "—"}
                        </span>
                      </td>

                      <td>
                        {employee.designation || "—"}
                      </td>

                      <td>
                        {formatDate(employee.joiningDate)}
                      </td>

                      <td>
                        <div className="action-buttons">

                          <button
                            className="edit-button"
                            title="Edit employee"
                            onClick={() =>
                              openEditForm(employee)
                            }
                          >
                            ✎
                          </button>

                          <button
                            className="delete-button"
                            title="Delete employee"
                            onClick={() =>
                              deleteEmployee(employee._id)
                            }
                          >
                            ×
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="table-footer">
            Showing {filteredEmployees.length} of {totalEmployees} employees
          </div>

        </section>

        {/* FOOTER */}
        <footer className="footer">
          © {new Date().getFullYear()} EmployEase.
          Employee Management System.
        </footer>

      </main>

      {/* ADD / EDIT EMPLOYEE MODAL */}
      {showForm && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setShowForm(false);
            }
          }}
        >

          <div className="modal">

            <div className="modal-header">
              <div>
                <h2>
                  {editingId
                    ? "Edit Employee"
                    : "Add New Employee"}
                </h2>

                <p>
                  Enter the employee details below.
                </p>
              </div>

              <button
                className="close-button"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-grid">

                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Phone Number *</label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Department *</label>
                  <input
                    name="department"
                    value={form.department}
                    onChange={handleChange}
                    placeholder="e.g. IT"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Designation *</label>
                  <input
                    name="designation"
                    value={form.designation}
                    onChange={handleChange}
                    placeholder="e.g. Software Developer"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Joining Date *</label>
                  <input
                    type="date"
                    name="joiningDate"
                    value={form.joiningDate}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <div className="modal-actions">

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Employee"
                      : "Save Employee"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;
