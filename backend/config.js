
require("dotenv").config();

// Comma-separated usernames (ADMIN_USERNAMES) that may manage events.
const adminUsernames = (process.env.ADMIN_USERNAMES || "")
  .split(",")
  .map((name) => name.trim().toLowerCase())
  .filter(Boolean);

const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  dbName: process.env.DB_NAME || "school_events",
  jwtSecret: process.env.JWT_SECRET || "school-events-dev-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  adminUsernames,
};

module.exports = config;
