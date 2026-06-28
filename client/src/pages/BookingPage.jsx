import React, { useState, useEffect, useCallback } from "react";
import Header from "../components/Header";
import RoomTabs from "../components/RoomTabs";
import RoomDetailCard from "../components/RoomDetailCard";
import DateNavigator from "../components/DateNavigator";
import ScheduleGrid from "../components/ScheduleGrid";
import BookingsList from "../components/BookingsList";
import BookingModal from "../components/BookingModal";
import { useAuth } from "../context/AuthContext";
import api from "../api/client";

function todayStr() {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function BookingPage() {
  const { user } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [activeRoomId, setActiveRoomId] = useState(null);
  const [date, setDate] = useState(todayStr());
  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [defaultStartHour, setDefaultStartHour] = useState(9);
  const [modalError, setModalError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get("/rooms").then((res) => {
      setRooms(res.data);
      if (res.data.length > 0) setActiveRoomId(res.data[0]._id);
    });
  }, []);

  const loadBookings = useCallback(() => {
    if (!activeRoomId) return;
    setLoadingBookings(true);
    api
      .get("/bookings", { params: { room: activeRoomId, date } })
      .then((res) => setBookings(res.data))
      .finally(() => setLoadingBookings(false));
  }, [activeRoomId, date]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const activeRoom = rooms.find((r) => r._id === activeRoomId);

  function openCreateModal(hour) {
    setEditingBooking(null);
    setDefaultStartHour(hour);
    setModalError("");
    setModalOpen(true);
  }

  function openEditModal(booking) {
    setEditingBooking(booking);
    setModalError("");
    setModalOpen(true);
  }

  async function handleModalSubmit(payload) {
    setSubmitting(true);
    setModalError("");
    try {
      if (editingBooking) {
        await api.put(`/bookings/${editingBooking._id}`, payload);
        setToast({ type: "success", message: "Booking updated successfully" });
      } else {
        await api.post("/bookings", { ...payload, roomId: activeRoomId, date });
        setToast({ type: "success", message: "Booking created successfully — confirmation email sent" });
      }
      setModalOpen(false);
      loadBookings();
    } catch (err) {
      setModalError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(booking) {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await api.delete(`/bookings/${booking._id}`);
      setToast({ type: "success", message: "Booking cancelled successfully" });
      loadBookings();
    } catch (err) {
      setToast({ type: "error", message: err.response?.data?.message || "Could not cancel booking" });
    }
  }

  return (
    <div>
      <Header />

      <main className="qpay-main">
        {rooms.length > 0 && (
          <RoomTabs rooms={rooms} activeRoomId={activeRoomId} onSelect={setActiveRoomId} />
        )}

        <RoomDetailCard room={activeRoom} />

        <DateNavigator date={date} onChange={setDate} />

        {activeRoom && (
          <ScheduleGrid
            roomName={activeRoom.name}
            bookings={bookings}
            onSlotClick={openCreateModal}
            onBookingClick={openEditModal}
          />
        )}

        {user && (
          <BookingsList
            date={date}
            bookings={bookings}
            currentUser={user}
            onEdit={openEditModal}
            onDelete={handleDelete}
          />
        )}
      </main>

      <BookingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        roomName={activeRoom?.name}
        date={date}
        defaultStartHour={defaultStartHour}
        initialBooking={editingBooking}
        error={modalError}
        submitting={submitting}
      />

      {toast && (
        <div className={`qpay-toast ${toast.type === "error" ? "qpay-toast-error" : "qpay-toast-success"}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
