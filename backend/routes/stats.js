const express = require("express");
const authenticate = require("../middleware/auth");

const router = express.Router();

// GET /stats - summary used by the dashboard overview (protected).
router.get("/", authenticate, async (req, res, next) => {
  try {
    const db = req.app.locals.db;
    const events = await db
      .collection("events")
      .find({})
      .sort({ date: 1 })
      .toArray();
    const registrations = await db
      .collection("registrations")
      .find({})
      .toArray();

    const confirmed = registrations.filter((r) => r.status === "confirmed");

    // Count confirmed seats per event, then derive seats remaining.
    const perEventMap = new Map(
      events.map((event) => [
        String(event._id),
        {
          eventId: String(event._id),
          title: event.title,
          date: event.date,
          capacity: Number(event.capacity) || 0,
          count: 0,
        },
      ])
    );

    confirmed.forEach((registration) => {
      const row = perEventMap.get(String(registration.eventId));
      if (row) row.count += 1;
    });

    const registrationsPerEvent = [...perEventMap.values()].map((row) => ({
      ...row,
      seatsRemaining: Math.max(row.capacity - row.count, 0),
    }));

    const seatsRemainingPerEvent = registrationsPerEvent.map((row) => ({
      eventId: row.eventId,
      title: row.title,
      capacity: row.capacity,
      confirmed: row.count,
      seatsRemaining: row.seatsRemaining,
    }));

    // Group registrations by department for the bar chart.
    const departmentMap = {};
    registrations.forEach((registration) => {
      const key = registration.department || "Unassigned";
      departmentMap[key] = (departmentMap[key] || 0) + 1;
    });
    const registrationsPerDepartment = Object.entries(departmentMap)
      .map(([department, count]) => ({ department, count }))
      .sort((a, b) => b.count - a.count);

    const totalCapacity = events.reduce(
      (sum, event) => sum + (Number(event.capacity) || 0),
      0
    );
    const totalSeatsRemaining = registrationsPerEvent.reduce(
      (sum, row) => sum + row.seatsRemaining,
      0
    );

    const mostPopular = [...registrationsPerEvent].sort(
      (a, b) => b.count - a.count
    )[0];

    res.status(200).json({
      totalEvents: events.length,
      totalRegistrations: registrations.length,
      confirmedRegistrations: confirmed.length,
      totalCapacity,
      totalSeatsRemaining,
      mostPopularEvent:
        mostPopular && mostPopular.count > 0 ? mostPopular : null,
      registrationsPerEvent,
      seatsRemainingPerEvent,
      registrationsPerDepartment,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
