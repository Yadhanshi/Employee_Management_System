
import { useEffect, useState } from "react";
import {
  getEmployees,
  addEmployee,
  updateEmployee,
  deleteEmployee
} from "./services/employeeService";

import EmployeeForm from "./components/EmployeeForm";
import EmployeeTable from "./components/EmployeeTable";

import {
  Users,
  UserPlus,
  Building2,
  Search,
  RefreshCw
} from "lucide-react";

import "./App.css";

function App() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingEmployee, setEditingEmployee] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All");

  // Load employees from MongoDB
  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getEmployees();

      setEmployees(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Loading error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load employees. Please check your backend connection."
      );
    } finally {
      setLoading(false);
    }
  };

  // Automatically load records when application starts
  useEffect(() => {
    loadEmployees();
  }, []);

  // Add or update employee
  const handleSubmit = async (formData) => {
    try {
      setError("");
      setSuccess("");

      if (editingEmployee) {
        await updateEmployee(editingEmployee._id, formData);
        setSuccess("Employee updated successfully!");
        setEditingEmployee(null);
      } else {
        await addEmployee(formData);
        setSuccess("Employee added successfully!");
      }

      // Fetch latest records from MongoDB
      await loadEmployees();
    } catch (err) {
      console.error("Save error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to save employee. Please try again."
      );
    }
  };

  // Select employee for editing
  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Delete employee
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmDelete) return;

    try {
      setError("");
      setSuccess("");

      await deleteEmployee(id);

      setSuccess("Employee deleted successfully!");

      if (editingEmployee?._id === id) {
        setEditingEmployee(null);
      }

      await loadEmployees();
    } catch (err) {
      console.error("Delete error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to delete employee."
      );
    }
  };

  // Filter employees
  const filteredEmployees = employees.filter((employee) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      employee.name?.toLowerCase().includes(search) ||
      employee.email?.toLowerCase().includes(search) ||
      employee.designation?.toLowerCase().includes(search);

    const matchesDepartment =
      departmentFilter === "All" ||
      employee.department === departmentFilter;

    return matchesSearch && matchesDepartment;
  });

  const departments = [
    "All",
    ...new Set(employees.map((employee) => employee.department))
  ];

  const totalEmployees = employees.length;

  const totalDepartments = new Set(
    employees.map((employee) => employee.department)
  ).size;

  return (
    <div className="app-layout">
      <main className="main-panel">

        {/* Header */}
        <header className="top-header">
          <div>
            <h2>PeopleDesk</h2>
            <p>Employee Management System</p>
          </div>

          <div className="header-right">
            <span>Admin</span>
            <div className="profile-avatar">A</div>
          </div>
        </header>

        <div className="dashboard-content">

          {/* Page heading */}
          <div className="page-heading">
            <div>
              <p className="eyebrow">OVERVIEW</p>
              <h1>Employee Dashboard</h1>
              <p>Manage your employee records in one place.</p>
            </div>

            <button
              className="refresh-btn"
              onClick={loadEmployees}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {/* Messages */}
          {success && (
            <div className="alert success-message">
              {success}
            </div>
          )}

          {error && (
            <div className="alert error-message">
              {error}
            </div>
          )}

          {/* Statistics */}
          <section className="stats-grid">

            <div className="stat-card">
              <div className="stat-top">
                <span>Total Employees</span>
                <Users size={20} />
              </div>
              <h2 className="stat-number">{totalEmployees}</h2>
              <p>Registered employees</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Departments</span>
                <Building2 size={20} />
              </div>
              <h2 className="stat-number">{totalDepartments}</h2>
              <p>Active departments</p>
            </div>

            <div className="stat-card">
              <div className="stat-top">
                <span>Showing Records</span>
                <UserPlus size={20} />
              </div>
              <h2 className="stat-number">
                {filteredEmployees.length}
              </h2>
              <p>Matching employees</p>
            </div>

          </section>

          {/* Add Employee Form */}
          <section className="content-card form-card">
            <EmployeeForm
              onSubmit={handleSubmit}
              editingEmployee={editingEmployee}
              onCancel={() => setEditingEmployee(null)}
            />
          </section>

          {/* Employee Directory */}
          <section className="content-card records-card">

            <div className="records-heading">
              <div>
                <h2>Employee Directory</h2>
                <p>View and manage your employee records.</p>
              </div>

              <span className="record-count">
                {filteredEmployees.length} Records
              </span>
            </div>

            {/* Search and filter */}
            <div className="filter-bar">

              <div className="search-box">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Search by name, email or designation..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <select
                className="department-filter"
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              >
                {departments.map((department) => (
                  <option key={department} value={department}>
                    {department === "All"
                      ? "All Departments"
                      : department}
                  </option>
                ))}
              </select>

            </div>

            {/* Employee records */}
            {loading ? (
              <div className="loading-state">
                Loading employee records...
              </div>
            ) : (
              <EmployeeTable
                employees={filteredEmployees}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            )}

          </section>

          <footer className="page-footer">
            Employee Management System
          </footer>

        </div>
      </main>
    </div>
  );
}

export default App;
