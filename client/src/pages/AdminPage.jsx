import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import api from "../api/client";

function formatTime12h(time24) {
  const [h, m] = time24.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export default function AdminPage() {
  const [tab, setTab] = useState("members");
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const [newUser, setNewUser] = useState({ username: "", displayName: "", email: "", password: "", role: "member" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function loadAll() {
    setLoading(true);
    Promise.all([api.get("/admin/users"), api.get("/admin/bookings")])
      .then(([u, b]) => {
        setUsers(u.data);
        setBookings(b.data);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadAll();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  async function handleAddUser(e) {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await api.post("/admin/users", newUser);
      setNewUser({ username: "", displayName: "", email: "", password: "", role: "member" });
      setToast({ type: "success", message: "Member added successfully" });
      loadAll();
    } catch (err) {
      setFormError(err.response?.data?.message || "Could not add member");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemoveUser(id) {
    if (!window.confirm("Remove this member? They will no longer be able to log in.")) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setToast({ type: "success", message: "Member removed successfully" });
      loadAll();
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || "Could not remove member" });
    }
  }

  async function handleDeleteBooking(id) {
    if (!window.confirm("Delete this booking?")) return;
    try {
      await api.delete(`/bookings/${id}`);
      setToast({ type: "success", message: "Booking deleted successfully" });
      loadAll();
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || "Could not delete booking" });
    }
  }

  return (
    <div>
      <Header />
      <main className="qpay-main">
        <h2 className="qpay-page-title">Admin</h2>

        <div className="qpay-admin-tabs">
          <button
            className={`qpay-admin-tab ${tab === "members" ? "qpay-admin-tab-active" : ""}`}
            onClick={() => setTab("members")}
          >
            Members
          </button>
          <button
            className={`qpay-admin-tab ${tab === "bookings" ? "qpay-admin-tab-active" : ""}`}
            onClick={() => setTab("bookings")}
          >
            All Bookings
          </button>
        </div>

        {loading && <p className="qpay-empty-state">Loading…</p>}

        {!loading && tab === "members" && (
          <>
            <div className="qpay-room-card qpay-admin-form-card">
              <h3 className="qpay-schedule-title">Add member</h3>
              <form onSubmit={handleAddUser} className="qpay-admin-add-form">
                <input
                  className="qpay-input"
                  placeholder="Username"
                  value={newUser.username}
                  onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                  required
                />
                <input
                  className="qpay-input"
                  placeholder="Full name"
                  value={newUser.displayName}
                  onChange={(e) => setNewUser({ ...newUser, displayName: e.target.value })}
                  required
                />
                <input
                  className="qpay-input"
                  type="email"
                  placeholder="Email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                />
                <input
                  className="qpay-input"
                  type="password"
                  placeholder="Temporary password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                />
                <select
                  className="qpay-input"
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
                <button className="qpay-btn qpay-btn-primary" disabled={submitting}>
                  {submitting ? "Adding…" : "Add member"}
                </button>
              </form>
              {formError && <div className="qpay-alert qpay-alert-danger">{formError}</div>}
            </div>

            <div className="qpay-bookings-list-card">
              <h3 className="qpay-schedule-title">All members</h3>
              {users.map((u) => (
                <div className="qpay-booking-row" key={u.id}>
                  <div className="qpay-booking-row-main">
                    <div className="qpay-booking-row-top">
                      <strong>{u.displayName}</strong>
                      <span className="qpay-room-pill">{u.role}</span>
                    </div>
                    <div className="qpay-booking-row-meta">@{u.username} · {u.email}</div>
                  </div>
                  <div className="qpay-booking-row-actions">
                    <button className="qpay-icon-btn qpay-icon-btn-danger" title="Remove" onClick={() => handleRemoveUser(u.id)}>
                      🗑
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {!loading && tab === "bookings" && (
          <div className="qpay-bookings-list-card">
            <h3 className="qpay-schedule-title">All bookings</h3>
            {bookings.length === 0 && <p className="qpay-empty-state">No bookings yet.</p>}
            {bookings.map((b) => (
              <div className="qpay-booking-row" key={b._id}>
                <div className="qpay-booking-row-main">
                  <div className="qpay-booking-row-top">
                    <strong>{b.title}</strong>
                    <span className="qpay-room-pill">{b.room?.name}</span>
                  </div>
                  <div className="qpay-booking-row-meta">👤 {b.bookedBy?.displayName}</div>
                  <div className="qpay-booking-row-meta">📅 {b.date}</div>
                  <div className="qpay-booking-row-meta">
                    🕐 {formatTime12h(b.startTime)} – {formatTime12h(b.endTime)}
                  </div>
                </div>
                <div className="qpay-booking-row-actions">
                  <button className="qpay-icon-btn qpay-icon-btn-danger" title="Delete" onClick={() => handleDeleteBooking(b._id)}>
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {toast && (
        <div className={`qpay-toast ${toast.type === "error" ? "qpay-toast-error" : "qpay-toast-success"}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
