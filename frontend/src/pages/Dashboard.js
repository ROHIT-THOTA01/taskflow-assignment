import React, { useState, useEffect, useCallback } from "react";
import { getTasks, deleteTask } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import TaskModal from "../components/TaskModal";
import "./Dashboard.css";

const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({ status: "", priority: "" });
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      const res = await getTasks(params);
      setTasks(res.data.data.tasks);
    } catch (err) {
      setError("Failed to load tasks.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    setDeleting(id);
    try {
      await deleteTask(id);
      setTasks((t) => t.filter((task) => task._id !== id));
    } catch {
      setError("Failed to delete task.");
    } finally {
      setDeleting(null);
    }
  };

  const openCreate = () => { setEditTask(null); setShowModal(true); };
  const openEdit = (task) => { setEditTask(task); setShowModal(true); };
  const handleSaved = () => { setShowModal(false); fetchTasks(); };

  const stats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === "todo").length,
    inProgress: tasks.filter((t) => t.status === "in-progress").length,
    done: tasks.filter((t) => t.status === "done").length,
  };

  return (
    <div className="dashboard">
      <div className="container">
        {/* Header */}
        <div className="dash-header">
          <div>
            <h1 className="dash-title">My Workspace</h1>
            <p className="dash-sub">Welcome back, <strong>{user?.name}</strong></p>
          </div>
          <button className="btn btn-primary" onClick={openCreate}>
            + New Task
          </button>
        </div>

        {/* Stats Row */}
        <div className="stats-row">
          {[
            { label: "Total", value: stats.total, cls: "" },
            { label: "To Do", value: stats.todo, cls: "todo" },
            { label: "In Progress", value: stats.inProgress, cls: "ip" },
            { label: "Done", value: stats.done, cls: "done" },
          ].map((s) => (
            <div key={s.label} className={`stat-card stat-${s.cls}`}>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="filters-row">
          <select
            value={filters.status}
            onChange={(e) => setFilters((f) => ({ ...f, status: e.target.value }))}
            style={{ width: "auto" }}
          >
            <option value="">All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select
            value={filters.priority}
            onChange={(e) => setFilters((f) => ({ ...f, priority: e.target.value }))}
            style={{ width: "auto" }}
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          {(filters.status || filters.priority) && (
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setFilters({ status: "", priority: "" })}
            >
              Clear
            </button>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Task List */}
        {loading ? (
          <div className="page-loading" style={{ height: "200px" }}>
            <span className="spinner" /> Loading tasks…
          </div>
        ) : tasks.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: "2.5rem", marginBottom: "12px" }}>📭</div>
            <h3>No tasks yet</h3>
            <p>Create your first task to get started.</p>
            <button className="btn btn-primary" style={{ marginTop: "16px" }} onClick={openCreate}>
              + New Task
            </button>
          </div>
        ) : (
          <div className="task-list">
            {tasks.map((task) => (
              <div key={task._id} className="task-card">
                <div className="task-main">
                  <div className="task-badges">
                    <span className={`badge badge-${task.status}`}>
                      {task.status === "in-progress" ? "In Progress" : task.status === "todo" ? "To Do" : "Done"}
                    </span>
                    <span className={`badge badge-${task.priority}`}>{task.priority}</span>
                  </div>
                  <h3 className={`task-title ${task.status === "done" ? "done-title" : ""}`}>
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="task-desc">{task.description}</p>
                  )}
                  <div className="task-meta">
                    {task.owner && <span>👤 {task.owner.name || task.owner.email}</span>}
                    {task.dueDate && (
                      <span>📅 {new Date(task.dueDate).toLocaleDateString()}</span>
                    )}
                    <span className="mono" style={{ color: "var(--text3)", fontSize: "0.75rem" }}>
                      {new Date(task.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="task-actions">
                  <button className="btn btn-ghost btn-sm" onClick={() => openEdit(task)}>
                    Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => handleDelete(task._id)}
                    disabled={deleting === task._id}
                  >
                    {deleting === task._id ? <span className="spinner" /> : "Delete"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <TaskModal task={editTask} onClose={() => setShowModal(false)} onSave={handleSaved} />
      )}
    </div>
  );
};

export default Dashboard;
