import React, { useState, useEffect } from "react";
import { getAdminStats, getAllUsers, updateUserRole, deleteUser } from "../utils/api";
import "./Admin.css";

const Admin = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([getAdminStats(), getAllUsers()]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data.users);
    } catch {
      setError("Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleRoleToggle = async (user) => {
    const newRole = user.role === "admin" ? "user" : "admin";
    if (!window.confirm(`Change ${user.name}'s role to ${newRole}?`)) return;
    try {
      await updateUserRole(user._id, newRole);
      setUsers((u) => u.map((x) => (x._id === user._id ? { ...x, role: newRole } : x)));
      setSuccess("Role updated.");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update role.");
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete ${user.name} and all their tasks?`)) return;
    try {
      await deleteUser(user._id);
      setUsers((u) => u.filter((x) => x._id !== user._id));
      setSuccess("User deleted.");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user.");
    }
  };

  const getStatusCount = (statusArr, key) =>
    statusArr?.find((s) => s._id === key)?.count ?? 0;

  if (loading) return (
    <div className="page-loading"><span className="spinner" /> Loading admin panel…</div>
  );

  return (
    <div className="admin-page">
      <div className="container">
        <div className="dash-header" style={{ marginBottom: "28px" }}>
          <div>
            <h1 className="dash-title">Admin Panel</h1>
            <p className="dash-sub">Platform overview & user management</p>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {stats && (
          <div className="stats-row" style={{ marginBottom: "36px" }}>
            <div className="stat-card">
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-label">Total Users</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.totalTasks}</div>
              <div className="stat-label">Total Tasks</div>
            </div>
            <div className="stat-card stat-ip">
              <div className="stat-value">{getStatusCount(stats.tasksByStatus, "in-progress")}</div>
              <div className="stat-label">In Progress</div>
            </div>
            <div className="stat-card stat-done">
              <div className="stat-value">{getStatusCount(stats.tasksByStatus, "done")}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>
        )}

        <div className="section-title">Users ({users.length})</div>
        <div className="users-table card" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td className="mono" style={{ fontSize: "0.85rem", color: "var(--text2)" }}>{u.email}</td>
                  <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                  <td style={{ color: "var(--text3)", fontSize: "0.85rem" }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleRoleToggle(u)}
                      >
                        → {u.role === "admin" ? "user" : "admin"}
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(u)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Admin;
