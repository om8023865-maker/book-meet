const express = require("express");
const Booking = require("../models/Booking");
const Room = require("../models/Room");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");
const { sendBookingNotification } = require("../utils/mailer");

const router = express.Router();

// GET bookings, optionally filtered by room + date
router.get("/", requireAuth, async (req, res) => {
  const { room, date } = req.query;

  const filter = {};
  if (room) filter.room = room;
  if (date) filter.date = date;

  const bookings = await Booking.find(filter)
    .populate("room", "name key")
    .populate("bookedBy", "username displayName")
    .sort({ date: 1, startTime: 1 });

  res.json(bookings);
});

// CREATE booking
router.post("/", requireAuth, async (req, res) => {
  try {
    const { title, notes, roomId, date, startTime, endTime, inviteeEmails } = req.body;

    if (!title || !roomId || !date || !startTime || !endTime) {
      return res.status(400).json({ message: "Please fill in all booking fields" });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(400).json({ message: "Invalid room selected" });
    }

    const start = new Date(`${date}T${startTime}`);
    const end = new Date(`${date}T${endTime}`);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({ message: "Invalid date or time" });
    }

    if (end <= start) {
      return res.status(400).json({ message: "End time must be after start time" });
    }

    const sameRoomDay = await Booking.find({ room: room._id, date }).populate(
      "bookedBy",
      "displayName"
    );

    const conflict = sameRoomDay.find((b) => {
      const existingStart = new Date(`${b.date}T${b.startTime}`);
      const existingEnd = new Date(`${b.date}T${b.endTime}`);
      return start < existingEnd && end > existingStart;
    });

    if (conflict) {
      const bookedByName = conflict.bookedBy?.displayName || "another user";
      return res.status(409).json({
        message: `${room.name} is already booked from ${conflict.startTime} to ${conflict.endTime} by ${bookedByName}`,
      });
    }

    const booking = await Booking.create({
      title,
      notes,
      room: room._id,
      date,
      startTime,
      endTime,
      bookedBy: req.user.id,
      invitees: Array.isArray(inviteeEmails) ? inviteeEmails : [],
    });

    const organizer = await User.findById(req.user.id);
    if (!organizer) {
      return res.status(401).json({ message: "Your session is invalid. Please log in again" });
    }

    const recipients = [organizer.email, ...(booking.invitees || [])];
    sendBookingNotification({ booking, room, organizer, recipients }).catch((e) =>
      console.error("Email send error:", e)
    );

    const populated = await Booking.findById(booking._id)
      .populate("room", "name key")
      .populate("bookedBy", "username displayName");

    res.status(201).json({ message: "Booking created successfully", booking: populated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong while creating the booking" });
  }
});

// UPDATE booking (owner or admin)
router.put("/:id", requireAuth, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    const isOwner = booking.bookedBy.toString() === req.user.id;
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Only the booking owner or admin can edit this booking" });
    }

    const { title, notes, date, startTime, endTime, inviteeEmails } = req.body;

    if (date) booking.date = date;
    if (startTime) booking.startTime = startTime;
    if (endTime) booking.endTime = endTime;
    if (title) booking.title = title;
    if (notes !== undefined) booking.notes = notes;
    if (Array.isArray(inviteeEmails)) booking.invitees = inviteeEmails;

    if (new Date(`${booking.date}T${booking.endTime}`) <= new Date(`${booking.date}T${booking.startTime}`)) {
      return res.status(400).json({ message: "End time must be after start time" });
    }

    const conflict = await Booking.find({
      room: booking.room,
      date: booking.date,
      _id: { $ne: booking._id },
    });

    const start = new Date(`${booking.date}T${booking.startTime}`);
    const end = new Date(`${booking.date}T${booking.endTime}`);

    const hasConflict = conflict.some((b) => {
      const existingStart = new Date(`${b.date}T${b.startTime}`);
      const existingEnd = new Date(`${b.date}T${b.endTime}`);
      return start < existingEnd && end > existingStart;
    });

    if (hasConflict) {
      return res.status(409).json({ message: "This time slot conflicts with another booking" });
    }

    await booking.save();

    const populated = await Booking.findById(booking._id)
      .populate("room", "name key")
      .populate("bookedBy", "username displayName");

    res.json({ message: "Booking updated successfully", booking: populated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong while updating the booking" });
  }
});

// DELETE booking (owner or admin)
router.delete("/:id", requireAuth, async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    return res.status(404).json({ message: "Booking not found" });
  }

  const isOwner = booking.bookedBy.toString() === req.user.id;
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Only the booking owner or admin can cancel this booking" });
  }

  await booking.deleteOne();

  res.json({ message: "Booking cancelled successfully" });
});

module.exports = router;
