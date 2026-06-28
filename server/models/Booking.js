const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      default: "",
      trim: true,
    },
    room: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    date: {
      type: String, // "YYYY-MM-DD"
      required: true,
    },
    startTime: {
      type: String, // "HH:MM" 24h
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    bookedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    invitees: {
      // emails of people who should be notified, beyond the booker
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

bookingSchema.index({ room: 1, date: 1 });

module.exports = mongoose.model("Booking", bookingSchema);
