const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true, // e.g. "hub-lab"
    },
    name: {
      type: String,
      required: true, // e.g. "Hub Lab"
    },
    location: {
      type: String,
      default: "",
    },
    seats: {
      type: Number,
      default: 0,
    },
    amenities: {
      type: [String],
      default: [],
    },
    image: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Room", roomSchema);
