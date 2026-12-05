const express = require("express");
const bcrypt = require("bcryptjs");

const router = express.Router();

const MIN_PASSWORD_LENGTH = 6;
const USERNAME_REGEX = /^[A-Za-z0-9_.-]{3,30}$/;

router.post("/", async (req, res, next) => {
  try {
    // Trim input so " alice " and "alice" are treated the same.
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    const username =
      typeof req.body.username === "string" ? req.body.username.trim() : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";

    const errors = {};
    if (!name) errors.name = "Name is required.";
    if (!username) {
      errors.username = "Username is required.";
    } else if (!USERNAME_REGEX.test(username)) {
      errors.username =
        "Username must be 3-30 characters (letters, numbers, . _ -).";
    }
    if (!password) {
      errors.password = "Password is required.";
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed.", errors });
    }

    const users = req.app.locals.users;

    // Clear duplicate message before trying to insert.
    const existing = await users.findOne({ username });
    if (existing) {
      return res.status(409).json({
        message: "That username is already taken. Please choose another.",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await users.insertOne({
      name,
      username,
      passwordHash,
      createdAt: new Date(),
    });

    res.status(201).json({ message: "Signup successful! You can now log in." });
  } catch (error) {
    // The unique index on users.username protects against race conditions.
    if (error.code === 11000) {
      return res.status(409).json({
        message: "That username is already taken. Please choose another.",
      });
    }
    next(error);
  }
});

module.exports = router;
