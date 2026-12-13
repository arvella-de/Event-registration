const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../config");
const { resolveRole } = require("../middleware/role");

const router = express.Router();

router.post("/", async (req, res, next) => {
  try {
    const username =
      typeof req.body.username === "string" ? req.body.username.trim() : "";
    const password =
      typeof req.body.password === "string" ? req.body.password : "";

    if (!username || !password) {
      return res.status(400).json({
        message: "Username and password are required.",
      });
    }

    const user = await req.app.locals.users.findOne({ username });

    if (!user) {
      return res.status(401).json({
        message: "Invalid username or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.passwordHash
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid username or password.",
      });
    }

    
    const role = resolveRole(user.username, user.role);

    const token = jwt.sign(
      { username: user.username, name: user.name, role },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    return res.status(200).json({
      message: "Login successful!",
      token,
      user: { name: user.name, username: user.username, role },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
