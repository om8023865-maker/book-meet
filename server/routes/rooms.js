const express = require("express");
const Room = require("../models/Room");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.get("/", requireAuth, async (req, res) => {
  const rooms = await Room.find().sort({ name: 1 });
  res.json(rooms);
});

module.exports = router;
