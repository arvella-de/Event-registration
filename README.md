# School Event Registration System

A full-stack class project for managing school events and student registrations.
It uses a **Vite + React 19** frontend and an **Express 5 + MongoDB** backend with
the native `mongodb` driver (no Mongoose).

## Features

- Browse upcoming school events with dates, venues and live seat counts.
- Sign up / log in with bcrypt-hashed passwords and JWT sessions.
- Register students for events, with validation and seat limits.
- Dashboard with summary cards and CSS bar charts (no chart library).
- Live search by name/registration number, filter by event and department, and
  sort by date.
- Edit and delete registrations through a modal form (delete asks for
  confirmation).
- Create, edit and delete events from the Events tab.
- Protected routes and protected write endpoints using JWT.
- Responsive layouts for mobile, tablet and desktop.

## Project structure

```
React/
├── backend/                 Express + MongoDB API
│   ├── config.js            Environment configuration
│   ├── server.js            App setup, DB connection, indexes, routes
│   ├── seed.js              Sample events + registrations + demo user
│   ├── middleware/
│   │   ├── auth.js          JWT auth middleware
│   │   └── error.js         404 + error handling
│   ├── routes/
│   │   ├── signup.js
│   │   ├── login.js
│   │   ├── events.js
│   │   ├── registrations.js
│   │   └── stats.js
│   └── utils/validators.js
└── reactapp1/               Vite + React frontend
    └── src/
        ├── api.js           fetch helper + auth header
        ├── constants.js
        ├── context/AuthContext.jsx
        └── components/      One component + one CSS file each
```

## Prerequisites

- Node.js 18+ (tested with Node 24)
- npm
- A running MongoDB server (default `mongodb://127.0.0.1:27017`)

## Backend setup

```bash
cd backend
npm install
copy .env.example .env      # Windows
# cp .env.example .env     # macOS/Linux
npm run seed                # optional: sample data + demo login
npm start
```

The API runs at `http://localhost:3000`.

### Backend environment variables

| Variable         | Default                     | Purpose                        |
| ---------------- | --------------------------- | ------------------------------ |
| `PORT`           | `3000`                      | API port                       |
| `MONGODB_URI`    | `mongodb://127.0.0.1:27017` | MongoDB connection string      |
| `DB_NAME`        | `school_events`             | Database name                  |
| `JWT_SECRET`     | dev fallback                | Secret used to sign JWTs       |
| `JWT_EXPIRES_IN` | `1d`                        | Token lifetime                 |

## Frontend setup

```bash
cd reactapp1
npm install
copy .env.example .env      # Windows
# cp .env.example .env     # macOS/Linux
npm start                   # same as npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

### Frontend environment variables

| Variable       | Default                 | Purpose        |
| -------------- | ----------------------- | -------------- |
| `VITE_API_URL` | `http://localhost:3000` | Backend API URL |

## Demo login

After running `npm run seed` in `backend/`:

- Username: `demo`
- Password: `demo123`

You can also create your own account from the Sign Up page.

## API endpoints

Public endpoints:

| Method | Endpoint              | Description                                   |
| ------ | --------------------- | --------------------------------------------- |
| GET    | `/`                   | Health check                                  |
| POST   | `/signup`             | Create a user (unique username, 6+ password)  |
| POST   | `/login`              | Returns a signed JWT + user                   |
| GET    | `/events`             | List events with seat counts                  |
| GET    | `/events/:id`         | Single event with seat counts                 |

Protected endpoints (send `Authorization: Bearer <token>`):

| Method | Endpoint              | Description                          |
| ------ | --------------------- | ------------------------------------ |
| GET    | `/registrations`      | List registrations (`search`, `event`, `department`, `sort`) — students get only their own, admins get all |
| GET    | `/registrations/:id`  | Single registration — own only (admins: any) |
| POST   | `/events`             | Create event (**admin only**)        |
| PUT    | `/events/:id`         | Update event (**admin only**)        |
| DELETE | `/events/:id`         | Delete event + its registrations (**admin only**) |
| POST   | `/registrations`      | Create registration (owned by the logged-in user) |
| PUT    | `/registrations/:id`  | Update registration — own only (admins: any) |
| DELETE | `/registrations/:id`  | Delete registration — own only (admins: any) |
| GET    | `/stats`              | Dashboard summary data (**admin only**)       |

Admin accounts are listed in `ADMIN_USERNAMES` (comma-separated) in `backend/.env`;
everyone who signs up becomes a student.

### Registration query examples

```
GET /registrations?search=amina
GET /registrations?event=<eventId>&department=Computer%20Science
GET /registrations?sort=oldest
```

## Validation and business rules

- All text input is trimmed before saving.
- Emails must match a standard email pattern.
- Registration numbers must be 4–20 characters (`A-Z`, `0-9`, `/`, `-`, `_`).
- `yearOfStudy` must be 1–6; phone numbers must be 7–20 characters.
- Invalid MongoDB ObjectIds return `400`; missing records return `404`.
- A `regNumber` cannot register twice for the same event (`409`).
- Registration is blocked when the event is full (`409`).
- Status must be `confirmed` or `cancelled`; cancelled seats are freed.
- A unique index on `users.username` prevents duplicate accounts.
- A unique index on `{ eventId, regNumber }` backs up the duplicate rule.

## Extra features (assignment requirement)

1. **Live search** by name or registration number (debounced).
2. **Filters** by event and department.
3. **Sort by date** (newest, oldest, name, event date).
4. **Summary chart** of registrations per event and per department.
5. **JWT authentication** with `ProtectedRoute` around `/dashboard`.

## Useful commands

```bash
# backend
npm start          # start API
npm run dev        # start API with --watch
npm run seed       # reset sample events/registrations and add demo user

# frontend
npm start          # start Vite dev server (alias of npm run dev)
npm run dev        # start Vite dev server
npm run build      # production build
npm run lint       # run oxlint
```

## Notes

- The frontend never hardcodes the API URL; it reads `VITE_API_URL`.
- The backend never hardcodes the Mongo URI, database name or port; it reads
  `backend/.env` through `dotenv`.
- Deleting an event also deletes its registrations so the dashboard has no
  orphan records.
