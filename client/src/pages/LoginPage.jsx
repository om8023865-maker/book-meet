import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!username || !password) {
      setError("Please enter username and password");
      return;
    }

    setSubmitting(true);
    try {
      await login(username, password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Cannot connect to server");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="qpay-login-page">
      <div className="qpay-login-card">
        <img src="/logo.png" alt="Qpay" className="qpay-login-logo" />
        <h1 className="qpay-login-title">Room Booking</h1>
        <p className="qpay-login-subtitle">Sign in to book a meeting room</p>

        <form onSubmit={handleSubmit}>
          <label className="qpay-field-label" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            className="qpay-input"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="username"
          />

          <label className="qpay-field-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            className="qpay-input"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />

          {error && <div className="qpay-alert qpay-alert-danger">{error}</div>}

          <button type="submit" className="qpay-btn qpay-btn-primary qpay-btn-block" disabled={submitting}>
            {submitting ? "Signing in…" : "Log in"}
          </button>
        </form>
      </div>
    </div>
  );
}
