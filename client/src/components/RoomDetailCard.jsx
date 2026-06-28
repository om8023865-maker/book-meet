import React from "react";

export default function RoomDetailCard({ room }) {
  if (!room) return null;

  return (
    <div className="qpay-room-card">
      <div
        className="qpay-room-image"
        style={room.image ? { backgroundImage: `url(${room.image})` } : undefined}
      />
      <div className="qpay-room-info">
        <div className="qpay-room-info-top">
          <h2 className="qpay-room-name">{room.name}</h2>
          <span className="qpay-room-seats">👥 {room.seats} seats</span>
        </div>
        <div className="qpay-room-location">📍 {room.location}</div>
      </div>
    </div>
  );
}

