const User = require("./models/User");
const Room = require("./models/Room");

const initialUsers = [
  { username: "khalid", displayName: "Khalid", email: "khalid@example.com", password: "Qpay@1234", role: "member" },
  { username: "marwa", displayName: "Marwa", email: "marwa@example.com", password: "Qpay@1234", role: "member" },
  { username: "omamah", displayName: "Omamah", email: "omamah@example.com", password: "Qpay@1234", role: "member" },
  { username: "taif", displayName: "Taif", email: "taif@example.com", password: "Qpay@1234", role: "member" },
  { username: "admin", displayName: "Admin", email: "admin@example.com", password: "admin123", role: "admin" },
];

const initialRooms = [
  {
    key: "hub-lab",
    name: "Hub Lab",
    location: "1st ",
    seats: 10,
    image: "/rooms/hub-lab.jpg",
  },
  {
    key: "training-room",
    name: "Training Room",
    location: "2nd ",
    seats: 20,
    image: "/rooms/training-room.jpg",
  },
];

async function runSeed() {
  for (const u of initialUsers) {
    const exists = await User.findOne({ username: u.username });
    if (exists) {
      console.log(`User "${u.username}" already exists, skipping`);
      continue;
    }
    const passwordHash = await User.hashPassword(u.password);
    await User.create({
      username: u.username,
      displayName: u.displayName,
      email: u.email,
      passwordHash,
      role: u.role,
    });
    console.log(`Created user "${u.username}"`);
  }

  for (const r of initialRooms) {
    const exists = await Room.findOne({ key: r.key });
    if (exists) {
      console.log(`Room "${r.name}" already exists, skipping`);
      continue;
    }
    await Room.create(r);
    console.log(`Created room "${r.name}"`);
  }
}

module.exports = { runSeed };
