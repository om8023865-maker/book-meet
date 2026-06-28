import React from "react";

const HOURS = Array.from({ length: 13 }, (_, i) => i + 8); 

function hourLabel(hour) {
  const period = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12} ${period}`;
}

function toMinutes(time) {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

export default function ScheduleGrid({ roomName, bookings, onSlotClick, onBookingClick }) {

  function findBookingForHour(hour) {
    const slotStart = hour * 60;
    const slotEnd = slotStart + 60;
    return bookings.find((b) => {
      const bStart = toMinutes(b.startTime);
      const bEnd = toMinutes(b.endTime);
      return bStart < slotEnd && bEnd > slotStart;
    });
  }

  return (
    <div className="qpay-schedule-card">
      <div className="qpay-schedule-header">
        <h3 className="qpay-schedule-title">Schedule — {roomName}</h3>
        <div className="qpay-schedule-legend">
          <span className="qpay-legend-item">
            <span className="qpay-legend-swatch qpay-legend-free" /> Free
          </span>
          <span className="qpay-legend-item">
            <span className="qpay-legend-swatch qpay-legend-booked" /> Booked
          </span>
        </div>
      </div>

      <div className="qpay-schedule-rows">
        {HOURS.map((hour) => {
          const booking = findBookingForHour(hour);
          const isStart = booking && toMinutes(booking.startTime) >= hour * 60 && toMinutes(booking.startTime) < hour * 60 + 60;

          return (
            <div className="qpay-schedule-row" key={hour}>
              <span className="qpay-schedule-time">{hourLabel(hour)}</span>
              {booking ? (
                <button
                  className="qpay-slot qpay-slot-booked"
                  onClick={() => onBookingClick(booking)}
                  title={`${booking.title} — ${booking.bookedBy?.displayName || ""}`}
                >
                  {isStart ? `${booking.title} — ${booking.bookedBy?.displayName || ""}` : ""}
                </button>
              ) : (
                <button className="qpay-slot qpay-slot-free" onClick={() => onSlotClick(hour)}>
                  + Book
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
