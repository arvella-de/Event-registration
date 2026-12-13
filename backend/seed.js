const { MongoClient } = require("mongodb");
const bcrypt = require("bcryptjs");
const config = require("./config");
const { resolveRole } = require("./middleware/role");


function daysFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

const events = [
  {
    title: "Annual Science Fair",
    description:
      "Students showcase science projects, experiments and innovations.",
    date: daysFromNow(14),
    time: "09:00",
    venue: "Main Auditorium",
    capacity: 120,
    category: "Academics",
  },
  {
    title: "Inter-House Sports Day",
    description:
      "Track and field competitions between the school houses. Come support your team!",
    date: daysFromNow(21),
    time: "08:00",
    venue: "School Sports Field",
    capacity: 200,
    category: "Sports",
  },
  {
    title: "Coding & Robotics Bootcamp",
    description:
      "A hands-on introduction to programming, electronics and robotics.",
    date: daysFromNow(7),
    time: "10:00",
    venue: "Computer Lab 2",
    capacity: 40,
    category: "Technology",
  },
  {
    title: "Cultural Heritage Festival",
    description:
      "A celebration of music, food, dance and traditions from our community.",
    date: daysFromNow(30),
    time: "12:00",
    venue: "School Grounds",
    capacity: 150,
    category: "Culture",
  },
  {
    title: "Career & University Expo",
    description:
      "Meet university representatives and professionals to plan your next steps.",
    date: daysFromNow(35),
    time: "09:30",
    venue: "Multipurpose Hall",
    capacity: 100,
    category: "Careers",
  },
];

// Sample registrations; eventIndex points into the events array above.
const sampleRegistrations = [
  ["Amina Yusuf", "SCH/2024/001", "amina.yusuf@example.com", "Computer Science", 2, "+254700000001", 0, "confirmed"],
  ["Brian Otieno", "SCH/2024/002", "brian.otieno@example.com", "Information Technology", 3, "+254700000002", 0, "confirmed"],
  ["Cynthia Wambui", "SCH/2024/003", "cynthia.wambui@example.com", "Business", 1, "+254700000003", 1, "confirmed"],
  ["David Kimani", "SCH/2024/004", "david.kimani@example.com", "Education", 4, "+254700000004", 1, "confirmed"],
  ["Esther Achieng", "SCH/2024/005", "esther.achieng@example.com", "Computer Science", 2, "+254700000005", 2, "confirmed"],
  ["Farhan Ali", "SCH/2024/006", "farhan.ali@example.com", "Information Technology", 2, "+254700000006", 2, "confirmed"],
  ["Grace Mwangi", "SCH/2024/007", "grace.mwangi@example.com", "Business", 3, "+254700000007", 3, "confirmed"],
  ["Henry Njoroge", "SCH/2024/008", "henry.njoroge@example.com", "Education", 1, "+254700000008", 3, "confirmed"],
  ["Irene Chebet", "SCH/2024/009", "irene.chebet@example.com", "Computer Science", 4, "+254700000009", 4, "confirmed"],
  ["James Muthoni", "SCH/2024/010", "james.muthoni@example.com", "Information Technology", 1, "+254700000010", 4, "cancelled"],
  ["Kevin Omondi", "SCH/2024/011", "kevin.omondi@example.com", "Business", 2, "+254700000011", 0, "confirmed"],
  ["Lucy Njeri", "SCH/2024/012", "lucy.njeri@example.com", "Education", 3, "+254700000012", 1, "confirmed"],
  ["Mercy Akinyi", "SCH/2024/013", "mercy.akinyi@example.com", "Computer Science", 1, "+254700000013", 2, "confirmed"],
  ["Nathan Kiptoo", "SCH/2024/014", "nathan.kiptoo@example.com", "Information Technology", 4, "+254700000014", 3, "confirmed"],
];

async function seed() {
  const client = new MongoClient(config.mongoUri);

  try {
    await client.connect();
    const db = client.db(config.dbName);
    const eventsCollection = db.collection("events");
    const registrationsCollection = db.collection("registrations");
    const usersCollection = db.collection("users");

    // Start from a clean demo dataset (users are preserved).
    await registrationsCollection.deleteMany({});
    await eventsCollection.deleteMany({});

    const now = new Date();
    const eventDocs = events.map((event) => ({ ...event, createdAt: now }));
    const eventResult = await eventsCollection.insertMany(eventDocs);
    const eventIds = Object.values(eventResult.insertedIds);

    const registrationDocs = sampleRegistrations.map(
      ([name, regNumber, email, department, yearOfStudy, phone, eventIndex, status]) => ({
        eventId: eventIds[eventIndex],
        name,
        regNumber,
        email,
        department,
        yearOfStudy,
        phone,
        status,
        createdAt: now,
        updatedAt: now,
      })
    );
    await registrationsCollection.insertMany(registrationDocs);

    // Demo login so the dashboard can be opened immediately.
    const demoRole = resolveRole("demo");
    const demo = await usersCollection.findOne({ username: "demo" });
    if (!demo) {
      await usersCollection.insertOne({
        name: "Demo Student",
        username: "demo",
        passwordHash: await bcrypt.hash("demo123", 10),
        role: demoRole,
        createdAt: now,
      });
    } else if (demo.role !== demoRole) {
      await usersCollection.updateOne(
        { username: "demo" },
        { $set: { role: demoRole } }
      );
    }

    console.log(`Seeded ${eventIds.length} events and ${registrationDocs.length} registrations.`);
    console.log("Demo login -> username: demo / password: demo123");
    console.log(
      `Admins (ADMIN_USERNAMES): ${
        config.adminUsernames.length ? config.adminUsernames.join(", ") : "none configured"
      }`
    );
  } finally {
    await client.close();
  }
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
