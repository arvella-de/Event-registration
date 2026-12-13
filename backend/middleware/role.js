const config = require("../config");

// Effective role: env-listed usernames always win, then any stored role,
// otherwise the account is a regular student.
function resolveRole(username, storedRole) {
  const normalized =
    typeof username === "string" ? username.trim().toLowerCase() : "";
  if (config.adminUsernames.includes(normalized)) return "admin";
  return storedRole === "admin" ? "admin" : "student";
}

// True when the token's user is an admin (env-listed or stored role).
function isAdminUser(user) {
  const tokenUser = user || {};
  const username =
    typeof tokenUser.username === "string"
      ? tokenUser.username.trim().toLowerCase()
      : "";
  return (
    tokenUser.role === "admin" || config.adminUsernames.includes(username)
  );
}

// Guards admin-only routes (event create/update/delete). Runs after
// authenticate, so req.user is set from the verified JWT.
function requireAdmin(req, res, next) {
  if (!isAdminUser(req.user)) {
    return res.status(403).json({
      message: "Admin access required to manage events.",
    });
  }
  return next();
}

// A registration is visible/editable by its owner; admins may access all.
function canAccessRegistration(user, registration) {
  if (isAdminUser(user)) return true;
  return Boolean(registration) && registration.ownerUsername === user.username;
}

module.exports = { resolveRole, isAdminUser, requireAdmin, canAccessRegistration };
