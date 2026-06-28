import React from "react";

function formatDateLabel(dateStr) {
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function shiftDate(dateStr, days) {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);

 
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function DateNavigator({ date, onChange }) {
  return (
    <div className="qpay-date-nav">
      <button
        className="qpay-date-arrow"
        onClick={() => onChange(shiftDate(date, -1))}
        aria-label="Previous day"
      >
        ‹
      </button>
      <span className="qpay-date-label">{formatDateLabel(date)}</span>
      <button
        className="qpay-date-arrow"
        onClick={() => onChange(shiftDate(date, 1))}
        aria-label="Next day"
      >
        ›
      </button>
    </div>
  );
}
