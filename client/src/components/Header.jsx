import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="qpay-header">
      <Link to="/" className="qpay-header-brand">
        <img src="/logo.png" alt="Qpay" className="qpay-header-logo" />
        <span className="qpay-header-divider" />
        <span className="qpay-header-title">Room Booking</span>
      </Link>

      {user && (
        <div className="qpay-header-right">
          {user.role === "admin" && (
            <Link to="/admin" className="qpay-header-link">
              Admin
            </Link>
          )}
          <span className="qpay-header-user">{user.displayName}</span>
          <button className="qpay-btn qpay-btn-ghost-light" onClick={handleLogout}>
            Log out
          </button>
        </div>
      )}
    </header>
  );
}
