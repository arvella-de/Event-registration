const jwt = require("jsonwebtoken");
const config = require("../config");

// Protects write routes. The client sends "Authorization: Bearer <token>".
// On success the decoded token is attached to req.user for the route to use.
function authenticate(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res
      .status(401)
      .json({ message: "Authentication required. Please log in." });
  }

  try {
    req.user = jwt.verify(token, config.jwtSecret);
    return next();
  } catch (error) {
    return res
      .status(401)
      .json({ message: "Invalid or expired token. Please log in again." });
  }
}

module.exports = authenticate;
