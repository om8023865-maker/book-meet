
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./db");
const { runSeed } = require("./seedData");

async function seed() {
  await connectDB();
  await runSeed();
  console.log("Seed complete");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
