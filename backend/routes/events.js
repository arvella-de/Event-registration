const express = require("express");
const authenticate = require("../middleware/auth");
const {
  TIME_REGEX,
  toObjectId,
  toInteger,
  trim,
} = require("../utils/validators");

const router = express.Router();

// Validate and normalise an event payload. Returns the clean values and
// a per-field errors object so the client can show inline messages.
function validateEvent(body) {
  const values = {
    title: trim(body.title),
    description: trim(body.description),
    date: trim(body.date),
    time: trim(body.time),
    venue: trim(body.venue),
    category: trim(body.category),
    capacity: toInteger(body.capacity),
  };

  const errors = {};

  if (!values.title) errors.title = "Title is required.";
  else if (values.title.length < 3)
    errors.title = "Title must be at least 3 characters.";

  if (!values.description) errors.description = "Description is required.";

  if (!values.date) {
    errors.date = "Date is required.";
  } else if (
    !/^\d{4}-\d{2}-\d{2}$/.test(values.date) ||
    Number.isNaN(Date.parse(values.date))
  ) {
    errors.date = "Date must be a valid date in YYYY-MM-DD format.";
  }

  if (!values.time) {
    errors.time = "Time is required.";
  } else if (!TIME_REGEX.test(values.time)) {
    errors.time = "Time must use the HH:MM 24-hour format.";
  }

  if (!values.venue) errors.venue = "Venue is required.";
  if (!values.category) errors.category = "Category is required.";

  if (!Number.isInteger(values.capacity) || values.capacity <= 0) {
    errors.capacity = "Capacity must be a whole number greater than 0.";
  }

  return { values, errors };
}

// Build a confirmed-registration count per event in one query.
async function getConfirmedCounts(db) {
  const rows = await db
    .collection("registrations")
    .aggregate([
      { $match: { status: "confirmed" } },
      { $group: { _id: "$eventId", count: { $sum: 1 } } },
    ])
    .toArray();

  const counts = new Map();
  rows.forEach((row) => counts.set(String(row._id), row.count));
  return counts;
}

// Add registeredCount / seatsRemaining so the UI can show remaining seats.
function decorateEvent(event, count = 0) {
  const capacity = Number(event.capacity) || 0;
  return {
    ...event,
    registeredCount: count,
    seatsRemaining: Math.max(capacity - count, 0),
  };
}

// GET /events - list all events (public), soonest first.
router.get("/", async (req, res, next) => {
  try {
    const events = req.app.locals.db.collection("events");
    const counts = await getConfirmedCounts(req.app.locals.db);

    const list = await events.find({}).sort({ date: 1, time: 1 }).toArray();
    res.status(200).json(
      list.map((event) =>
        decorateEvent(event, counts.get(String(event._id)) || 0)
      )
    );
  } catch (error) {
    next(error);
  }
});

// GET /events/:id - single event (public).
router.get("/:id", async (req, res, next) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid event id." });

    const events = req.app.locals.db.collection("events");
    const event = await events.findOne({ _id: id });
    if (!event) return res.status(404).json({ message: "Event not found." });

    const counts = await getConfirmedCounts(req.app.locals.db);
    res
      .status(200)
      .json(decorateEvent(event, counts.get(String(event._id)) || 0));
  } catch (error) {
    next(error);
  }
});

// POST /events - create an event (protected).
router.post("/", authenticate, async (req, res, next) => {
  try {
    const { values, errors } = validateEvent(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed.", errors });
    }

    const events = req.app.locals.db.collection("events");

    // Keep the schedule sane: no identical title on the same day.
    const duplicate = await events.findOne({
      title: values.title,
      date: values.date,
    });
    if (duplicate) {
      return res.status(409).json({
        message: "An event with this title already exists on that date.",
      });
    }

    const event = { ...values, createdAt: new Date() };
    const result = await events.insertOne(event);

    res.status(201).json({
      message: "Event created successfully.",
      event: decorateEvent({ ...event, _id: result.insertedId }, 0),
    });
  } catch (error) {
    next(error);
  }
});

// PUT /events/:id - update an event (protected).
router.put("/:id", authenticate, async (req, res, next) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid event id." });

    const events = req.app.locals.db.collection("events");
    const existing = await events.findOne({ _id: id });
    if (!existing) return res.status(404).json({ message: "Event not found." });

    const { values, errors } = validateEvent(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed.", errors });
    }

    const duplicate = await events.findOne({
      title: values.title,
      date: values.date,
      _id: { $ne: id },
    });
    if (duplicate) {
      return res.status(409).json({
        message: "An event with this title already exists on that date.",
      });
    }

    await events.updateOne({ _id: id }, { $set: values });

    const counts = await getConfirmedCounts(req.app.locals.db);
    res.status(200).json({
      message: "Event updated successfully.",
      event: decorateEvent(
        { ...existing, ...values },
        counts.get(String(id)) || 0
      ),
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /events/:id - delete an event and its registrations (protected).
router.delete("/:id", authenticate, async (req, res, next) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) return res.status(400).json({ message: "Invalid event id." });

    const events = req.app.locals.db.collection("events");
    const existing = await events.findOne({ _id: id });
    if (!existing) return res.status(404).json({ message: "Event not found." });

    // Remove dependent registrations so the dashboard has no orphan records.
    const removed = await req.app.locals.db
      .collection("registrations")
      .deleteMany({ eventId: id });
    await events.deleteOne({ _id: id });

    res.status(200).json({
      message: "Event deleted successfully.",
      deletedRegistrations: removed.deletedCount,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
