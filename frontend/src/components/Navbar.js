import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Navbar.css";

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <Link to="/dashboard" className="navbar-brand">
          <span className="brand-icon">⬡</span>
          <span>Task<strong>Flow</strong></span>
        </Link>

        {user && (
          <div className="navbar-links">
            <Link to="/dashboard" className={isActive("/dashboard") ? "nav-link active" : "nav-link"}>
              Dashboard
            </Link>
            {isAdmin && (
              <Link to="/admin" className={isActive("/admin") ? "nav-link active" : "nav-link"}>
                Admin
              </Link>
            )}
          </div>
        )}

        {user && (
          <div className="navbar-user">
            <span className="user-info">
              <span className="user-name">{user.name}</span>
              <span className={`badge badge-${user.role}`}>{user.role}</span>
            </span>
            <button className="btn btn-ghost btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
