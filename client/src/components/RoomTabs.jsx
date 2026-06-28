import React from "react";

export default function RoomTabs({ rooms, activeRoomId, onSelect }) {
  return (
    <div className="qpay-room-tabs">
      {rooms.map((room) => (
        <button
          key={room._id}
          className={`qpay-room-tab ${activeRoomId === room._id ? "qpay-room-tab-active" : ""}`}
          onClick={() => onSelect(room._id)}
        >
          {room.name}
        </button>
      ))}
    </div>
  );
}
