const mongoose = require("mongoose");

async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error(
      "MONGODB_URI is not set. Create a .env file (see .env.example) before starting the server."
    );
    process.exit(1);
  }

  const options = {};
  if (process.env.MONGODB_TLS_INSECURE === "true") {
    options.tlsAllowInvalidCertificates = true;
    console.warn(
      "MONGODB_TLS_INSECURE is enabled — TLS certificate verification is disabled (local dev only)."
    );
  }

  try {
    await mongoose.connect(uri, options);
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    const servers = err.cause?.servers;
    if (servers) {
      for (const [addr, server] of servers) {
        const detail = server.error?.message;
        if (detail) console.error(`  ${addr}: ${detail}`);
      }
    }
    process.exit(1);
  }
}

module.exports = connectDB;
