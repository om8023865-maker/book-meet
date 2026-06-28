const express = require("express");
const User = require("../models/User");
const Booking = require("../models/Booking");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth, requireAdmin);

// LIST all members
router.get("/users", async (req, res) => {
  const users = await User.find().sort({ createdAt: 1 });
  res.json(users.map((u) => u.toSafeObject()));
});

// ADD member
router.post("/users", async (req, res) => {
  try {
    const { username, displayName, email, password, role } = req.body;

    if (!username || !displayName || !email || !password) {
      return res.status(400).json({ message: "Please fill in all member fields" });
    }

    const existing = await User.findOne({ username: username.trim().toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "That username is already taken" });
    }

    const passwordHash = await User.hashPassword(password);

    const user = await User.create({
      username: username.trim().toLowerCase(),
      displayName,
      email,
      passwordHash,
      role: role === "admin" ? "admin" : "member",
    });

    res.status(201).json({ message: "Member added successfully", user: user.toSafeObject() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Something went wrong while adding the member" });
  }
});

// REMOVE member
router.delete("/users/:id", async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: "You cannot remove your own account while logged in" });
  }

  const user = await User.findByIdAndDelete(req.params.id);

  if (!user) {
    return res.status(404).json({ message: "Member not found" });
  }

  res.json({ message: "Member removed successfully" });
});

// RESET a member's password
router.put("/users/:id/password", async (req, res) => {
  const { password } = req.body;

  if (!password || password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "Member not found" });

  user.passwordHash = await User.hashPassword(password);
  await user.save();

  res.json({ message: "Password updated successfully" });
});

// ALL bookings (admin view, with optional filters)
router.get("/bookings", async (req, res) => {
  const bookings = await Booking.find()
    .populate("room", "name key")
    .populate("bookedBy", "username displayName")
    .sort({ date: -1, startTime: 1 });

  res.json(bookings);
});

module.exports = router;
