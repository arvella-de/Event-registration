// Catch-all for unknown routes.
function notFound(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

// Central error handler. Routes can pass errors here with next(error)
// or throw inside async handlers (Express 5 forwards rejected promises).
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  console.error("Unhandled error:", err);
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || "Internal server error.",
  });
}

module.exports = { notFound, errorHandler };
