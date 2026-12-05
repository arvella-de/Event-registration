// Central place for all environment-driven settings.
// Values come from backend/.env (loaded by dotenv) and fall back to safe defaults.
require("dotenv").config();

const config = {
  port: Number(process.env.PORT) || 3000,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017",
  dbName: process.env.DB_NAME || "school_events",
  jwtSecret: process.env.JWT_SECRET || "school-events-dev-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
};

module.exports = config;
