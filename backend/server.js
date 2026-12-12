const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

const config = require("./config");
const signupRoute = require("./routes/signup");
const loginRoute = require("./routes/login");
const eventsRoute = require("./routes/events");
const registrationRoutes = require("./routes/registrations");
const statsRoute = require("./routes/stats");
const { notFound, errorHandler } = require("./middleware/error");

const app = express();

app.use(cors());
app.use(express.json());


app.get("/", (req, res) => {
  res.json({ message: "School Event Registration API is running." });
});

app.use("/signup", signupRoute);
app.use("/login", loginRoute);
app.use("/events", eventsRoute);
app.use("/registrations", registrationRoutes);
app.use("/stats", statsRoute);


app.use(notFound);
app.use(errorHandler);

const client = new MongoClient(config.mongoUri);

async function start() {
  await client.connect();

  const db = client.db(config.dbName);

  
  app.locals.db = db;
  app.locals.users = db.collection("users");
  app.locals.events = db.collection("events");
  app.locals.registrations = db.collection("registrations");


  try {
    await app.locals.users.createIndex({ username: 1 }, { unique: true });
  } catch (error) {
    console.warn("Could not create unique users.username index:", error.message);
  }

  
  try {
    const registrations = app.locals.registrations;
    const indexes = await registrations.indexes();
    const existing = indexes.find(
      (index) => index.name === "eventId_1_regNumber_1"
    );
    
    if (
      existing &&
      (!existing.unique || !existing.partialFilterExpression)
    ) {
      await registrations.dropIndex(existing.name);
    }
    await registrations.createIndex(
      { eventId: 1, regNumber: 1 },
      { unique: true, partialFilterExpression: { eventId: { $exists: true } } }
    );
    await registrations.createIndex({ createdAt: -1 });
    await app.locals.events.createIndex({ date: 1 });
  } catch (error) {
    console.warn("Could not create registrations indexes:", error.message);
  }

  app.listen(config.port, () => {
    console.log(
      `School Event API running on http://localhost:${config.port} (db: ${config.dbName})`
    );
  });
}

start().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
