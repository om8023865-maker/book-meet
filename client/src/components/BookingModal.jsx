import React, { useState, useEffect } from "react";

export default function BookingModal({
  open,
  onClose,
  onSubmit,
  roomName,
  date,
  defaultStartHour,
  initialBooking,
  error,
  submitting,
}) {
  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [inviteeInput, setInviteeInput] = useState("");
  const [invitees, setInvitees] = useState([]);

  useEffect(() => {
    if (!open) return;

    if (initialBooking) {
      setTitle(initialBooking.title || "");
      setNotes(initialBooking.notes || "");
      setStartTime(initialBooking.startTime || "");
      setEndTime(initialBooking.endTime || "");
      setInvitees(initialBooking.invitees || []);
    } else {
      const start = `${String(defaultStartHour).padStart(2, "0")}:00`;
      const end = `${String(defaultStartHour + 1).padStart(2, "0")}:00`;
      setTitle("");
      setNotes("");
      setStartTime(start);
      setEndTime(end);
      setInvitees([]);
    }
    setInviteeInput("");
  }, [open, initialBooking, defaultStartHour]);

  if (!open) return null;

  function addInvitee() {
    const email = inviteeInput.trim();
    if (!email) return;
    const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!isValid) return;
    if (!invitees.includes(email)) {
      setInvitees([...invitees, email]);
    }
    setInviteeInput("");
  }

  function removeInvitee(email) {
    setInvitees(invitees.filter((e) => e !== email));
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSubmit({ title, notes, startTime, endTime, inviteeEmails: invitees });
  }

  return (
    <div className="qpay-modal-overlay" onClick={onClose}>
      <div className="qpay-modal" onClick={(e) => e.stopPropagation()}>
        <h3 className="qpay-modal-title">
          {initialBooking ? "Edit Booking" : "New Booking"} — {roomName}
        </h3>
        <p className="qpay-modal-subtitle">{date}</p>

        <form onSubmit={handleSubmit}>
          <label className="qpay-field-label">Meeting title</label>
          <input
            className="qpay-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Design review"
            required
          />

          <div className="qpay-modal-time-row">
            <div>
              <label className="qpay-field-label">Start time</label>
              <input
                type="time"
                className="qpay-input"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="qpay-field-label">End time</label>
              <input
                type="time"
                className="qpay-input"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
              />
            </div>
          </div>

          <label className="qpay-field-label">Notes (optional)</label>
          <textarea
            className="qpay-input qpay-textarea"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Agenda or details"
            rows={2}
          />

          <label className="qpay-field-label">Invite by email (optional)</label>
          <div className="qpay-invitee-row">
            <input
              className="qpay-input"
              value={inviteeInput}
              onChange={(e) => setInviteeInput(e.target.value)}
              placeholder="colleague@company.com"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addInvitee();
                }
              }}
            />
            <button type="button" className="qpay-btn qpay-btn-secondary" onClick={addInvitee}>
              Add
            </button>
          </div>

          {invitees.length > 0 && (
            <div className="qpay-invitee-chips">
              {invitees.map((email) => (
                <span className="qpay-chip" key={email}>
                  {email}
                  <button type="button" onClick={() => removeInvitee(email)} aria-label={`Remove ${email}`}>
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          {error && <div className="qpay-alert qpay-alert-danger">{error}</div>}

          <div className="qpay-modal-actions">
            <button type="button" className="qpay-btn qpay-btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="qpay-btn qpay-btn-primary" disabled={submitting}>
              {submitting ? "Saving…" : initialBooking ? "Save changes" : "Create booking"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
