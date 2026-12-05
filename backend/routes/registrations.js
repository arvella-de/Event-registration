const express = require("express");
const authenticate = require("../middleware/auth");
const {
  EMAIL_REGEX,
  REG_NUMBER_REGEX,
  PHONE_REGEX,
  toObjectId,
  toInteger,
  trim,
  escapeRegex,
} = require("../utils/validators");

const router = express.Router();

// Validate a registration payload. For PUT we merge in the existing document
// so callers may send only the fields they changed.
function validateRegistration(body, existing = null) {
  const pick = (key, fallback) =>
    body[key] === undefined ? fallback : body[key];

  const rawEventId =
    body.eventId !== undefined
      ? body.eventId
      : existing
        ? String(existing.eventId)
        : "";

  const values = {
    eventId: toObjectId(rawEventId),
    name: trim(pick("name", existing ? existing.name : "")),
    regNumber: trim(
      pick("regNumber", existing ? existing.regNumber : "")
    ).toUpperCase(),
    email: trim(pick("email", existing ? existing.email : "")).toLowerCase(),
    department: trim(pick("department", existing ? existing.department : "")),
    yearOfStudy: toInteger(
      pick("yearOfStudy", existing ? existing.yearOfStudy : undefined)
    ),
    phone: trim(pick("phone", existing ? existing.phone : "")),
    status:
      trim(pick("status", existing ? existing.status : "")).toLowerCase() ||
      "confirmed",
  };

  const errors = {};

  if (!values.eventId) errors.eventId = "Please select a valid event.";

  if (!values.name) errors.name = "Student name is required.";
  else if (values.name.length < 2)
    errors.name = "Student name must be at least 2 characters.";

  if (!values.regNumber) {
    errors.regNumber = "Registration number is required.";
  } else if (!REG_NUMBER_REGEX.test(values.regNumber)) {
    errors.regNumber =
      "Use 4-20 letters, numbers, /, - or _ (e.g. BUS/1234/2024).";
  }

  if (!values.email) {
    errors.email = "Email is required.";
  } else if (!EMAIL_REGEX.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.department) errors.department = "Department is required.";

  if (!Number.isInteger(values.yearOfStudy)) {
    errors.yearOfStudy = "Year of study is required.";
  } else if (values.yearOfStudy < 1 || values.yearOfStudy > 6) {
    errors.yearOfStudy = "Year of study must be between 1 and 6.";
  }

  if (!values.phone) {
    errors.phone = "Phone number is required.";
  } else if (!PHONE_REGEX.test(values.phone)) {
    errors.phone = "Enter a valid phone number.";
  }

  if (!["confirmed", "cancelled"].includes(values.status)) {
    errors.status = "Status must be either confirmed or cancelled.";
  }

  return { values, errors };
}

// Count confirmed registrations for an event. Used to enforce capacity.
async function countConfirmed(db, eventId, excludeId = null) {
  const query = { eventId, status: "confirmed" };
  if (excludeId) query._id = { $ne: excludeId };
  return db.collection("registrations").countDocuments(query);
}

// A shared aggregation that joins the event so the UI can show its title.
function basePipeline() {
  return [
    {
      $lookup: {
        from: "events",
        localField: "eventId",
        foreignField: "_id",
        as: "event",
      },
    },
    { $unwind: { path: "$event", preserveNullAndEmptyArrays: true } },
    {
      $addFields: {
        eventTitle: "$event.title",
        eventDate: "$event.date",
        eventVenue: "$event.venue",
      },
    },
    { $project: { event: 0 } },
  ];
}

// GET /registrations
// Filters: ?search= (name/regNumber), ?event= (eventId), ?department=
// Sort: ?sort=newest|oldest|name|eventDate
router.get("/", async (req, res, next) => {
  try {
    const { search, event, department, sort } = req.query;
    const match = {};

    if (search && String(search).trim()) {
      const pattern = escapeRegex(String(search).trim());
      match.$or = [
        { name: { $regex: pattern, $options: "i" } },
        { regNumber: { $regex: pattern, $options: "i" } },
      ];
    }

    if (event) {
      const eventId = toObjectId(String(event));
      if (!eventId) {
        return res.status(400).json({ message: "Invalid event filter." });
      }
      match.eventId = eventId;
    }

    if (department && String(department).trim()) {
      match.department = {
        $regex: `^${escapeRegex(String(department).trim())}$`,
        $options: "i",
      };
    }

    const sortStages = {
      oldest: { createdAt: 1 },
      newest: { createdAt: -1 },
      name: { name: 1 },
      eventDate: { eventDate: 1 },
    };
    const sortStage = sortStages[sort] || sortStages.newest;

    const pipeline = [
      { $match: match },
      ...basePipeline(),
      { $sort: sortStage },
    ];

    const rows = await req.app.locals.db
      .collection("registrations")
      .aggregate(pipeline)
      .toArray();

    res.status(200).json(rows);
  } catch (error) {
    next(error);
  }
});

// GET /registrations/:id
router.get("/:id", async (req, res, next) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Invalid registration id." });
    }

    const rows = await req.app.locals.db
      .collection("registrations")
      .aggregate([{ $match: { _id: id } }, ...basePipeline()])
      .toArray();

    if (rows.length === 0) {
      return res.status(404).json({ message: "Registration not found." });
    }

    res.status(200).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

// POST /registrations - register a student (protected).
router.post("/", authenticate, async (req, res, next) => {
  try {
    const { values, errors } = validateRegistration(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed.", errors });
    }

    const db = req.app.locals.db;
    const events = db.collection("events");
    const registrations = db.collection("registrations");

    const event = await events.findOne({ _id: values.eventId });
    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    // Business rule: a student cannot register twice for the same event.
    const duplicate = await registrations.findOne({
      eventId: values.eventId,
      regNumber: values.regNumber,
    });
    if (duplicate) {
      return res.status(409).json({
        message: `Registration number ${values.regNumber} is already registered for this event.`,
      });
    }

    // Business rule: block new confirmed seats once capacity is reached.
    if (values.status === "confirmed") {
      const confirmed = await countConfirmed(db, values.eventId);
      if (confirmed >= Number(event.capacity)) {
        return res.status(409).json({
          message: "This event is full. No seats remaining.",
        });
      }
    }

    const now = new Date();
    const registration = { ...values, createdAt: now, updatedAt: now };
    const result = await registrations.insertOne(registration);

    res.status(201).json({
      message: "Registration saved successfully.",
      registration: {
        ...registration,
        _id: result.insertedId,
        eventTitle: event.title,
        eventDate: event.date,
        eventVenue: event.venue,
      },
    });
  } catch (error) {
    // Unique compound index fallback for concurrent duplicate requests.
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This student is already registered for this event.",
      });
    }
    next(error);
  }
});

// PUT /registrations/:id - edit a registration (protected).
router.put("/:id", authenticate, async (req, res, next) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Invalid registration id." });
    }

    const db = req.app.locals.db;
    const events = db.collection("events");
    const registrations = db.collection("registrations");

    const existing = await registrations.findOne({ _id: id });
    if (!existing) {
      return res.status(404).json({ message: "Registration not found." });
    }

    const { values, errors } = validateRegistration(req.body, existing);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ message: "Validation failed.", errors });
    }

    const event = await events.findOne({ _id: values.eventId });
    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    const duplicate = await registrations.findOne({
      eventId: values.eventId,
      regNumber: values.regNumber,
      _id: { $ne: id },
    });
    if (duplicate) {
      return res.status(409).json({
        message: `Registration number ${values.regNumber} is already registered for this event.`,
      });
    }

    if (values.status === "confirmed") {
      const confirmed = await countConfirmed(db, values.eventId, id);
      if (confirmed >= Number(event.capacity)) {
        return res.status(409).json({
          message: "This event is full. No seats remaining.",
        });
      }
    }

    const updated = { ...values, updatedAt: new Date() };
    await registrations.updateOne({ _id: id }, { $set: updated });

    res.status(200).json({
      message: "Registration updated successfully.",
      registration: {
        ...existing,
        ...updated,
        eventTitle: event.title,
        eventDate: event.date,
        eventVenue: event.venue,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This student is already registered for this event.",
      });
    }
    next(error);
  }
});

// DELETE /registrations/:id - remove a registration (protected).
router.delete("/:id", authenticate, async (req, res, next) => {
  try {
    const id = toObjectId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: "Invalid registration id." });
    }

    const result = await req.app.locals.db
      .collection("registrations")
      .deleteOne({ _id: id });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Registration not found." });
    }

    res.status(200).json({ message: "Registration deleted successfully." });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
