import React from "react";

function formatTime12h(time24) {
  const [h, m] = time24.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export default function BookingsList({ date, bookings, currentUser, onEdit, onDelete }) {
  const dateLabel = new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="qpay-bookings-list-card">
      <h3 className="qpay-schedule-title">All bookings — {dateLabel}</h3>

      {bookings.length === 0 && <p className="qpay-empty-state">No bookings for this day yet.</p>}

      {bookings.map((b) => {
        const canManage = currentUser.role === "admin" || b.bookedBy?._id === currentUser.id || b.bookedBy?.id === currentUser.id;

        return (
          <div className="qpay-booking-row" key={b._id}>
            <div className="qpay-booking-row-main">
              <div className="qpay-booking-row-top">
                <strong>{b.title}</strong>
                <span className="qpay-room-pill">{b.room?.name}</span>
              </div>
              <div className="qpay-booking-row-meta">👤 {b.bookedBy?.displayName}</div>
              <div className="qpay-booking-row-meta">
                🕐 {formatTime12h(b.startTime)} – {formatTime12h(b.endTime)}
              </div>
              {b.notes && <div className="qpay-booking-row-meta">📝 {b.notes}</div>}
            </div>

            {canManage && (
              <div className="qpay-booking-row-actions">
                <button className="qpay-icon-btn" title="Edit" onClick={() => onEdit(b)}>
                  ✎
                </button>
                <button className="qpay-icon-btn qpay-icon-btn-danger" title="Cancel" onClick={() => onDelete(b)}>
                  🗑
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
