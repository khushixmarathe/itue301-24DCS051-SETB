# MediSlot — Multi-Speciality Clinic Appointment Booking System

**Course:** ITUE301 · Open-Book Practical Examination (Set B)  
**Student:** Khushi Marathe (`24DCS051`)  
**Tech Stack:** React (Vite), Express.js, MongoDB + Mongoose, JWT, bcryptjs, `node-cache`, Node.js `EventEmitter`

---

## Project Structure

```text
itue301-exam-24dcs051/
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js                  # Entry point (starts Express + MongoDB + listeners)
│   ├── app.js                     # Express pipeline & route mounting
│   ├── seed.js                    # Seeds 5 doctors (1 unavailable) + demo patient & doctor users
│   ├── config/
│   │   ├── constants.js
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Doctor.js
│   │   └── Appointment.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateAppointment.js
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── doctorRoutes.js
│   │   └── appointmentRoutes.js
│   ├── utils/
│   │   └── cache.js               # node-cache instance (TTL: 60s)
│   ├── events/
│   │   └── appointmentEvents.js   # Custom EventEmitter subclass singleton
│   └── listeners/
│       └── reminderListener.js    # Async 2s SMS reminder simulator
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx                # React Router + lazy DoctorPanel
        ├── index.css
        ├── api/api.js
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── AppointmentCard.jsx
        │   ├── NavBar.jsx
        │   └── ProtectedRoute.jsx
        └── pages/
            ├── LoginPage.jsx
            ├── BookAppointmentPage.jsx
            ├── MyAppointmentsPage.jsx
            └── DoctorPanel.jsx
```

---

## MongoDB Setup Steps

1. Install and start MongoDB locally (`mongod` on port `27017`), **or** create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Copy `backend/.env.example` to `backend/.env` and set your real connection string and JWT secret:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_strong_random_secret
   ```
   *(Never commit `.env` to GitHub.)*
3. Seed the database with initial doctors (at least one with `isAvailable: false`) and demo accounts:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   Demo accounts created by `seed.js`:
   - **Patient:** `khushi@medislot.in` / `Patient@123`
   - **Doctor:** `doctor@medislot.in` / `Doctor@123`

---

## Running the Backend

```bash
cd backend
npm install
npm start
# or directly:
node server.js
```

The Express API listens on `http://localhost:5000` (or the `PORT` configured in `backend/.env`).

---

## Running the Frontend

1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start the Vite development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

---

## REST API & Richardson Maturity Model (Task 3)

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient (`role` forced to `patient`) |
| `POST` | `/api/v1/auth/login` | Public | Authenticate user and return 1h JWT |
| `GET` | `/api/v1/doctors` | Public | List doctors with fees (cached 60s, `X-Cache` header) |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle `isAvailable` and invalidate doctor cache |
| `POST` | `/api/v1/appointments` | Patient | Book appointment (clash check, server fee, async reminder) |
| `GET` | `/api/v1/appointments/my` | Patient | List logged-in patient's appointments (newest first) |
| `GET` | `/api/v1/appointments` | Doctor | List clinic appointments for Doctor Panel |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Owner | Cancel `booked` appointment (`403` if non-owner) |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Forward-only transition (`booked → checked-in → in-consultation → completed`) |

### Richardson Maturity Model Level
This API reaches **Level 2** of the Richardson Maturity Model. It organizes resources into distinct noun-based URIs (`/api/v1/doctors`, `/api/v1/appointments/:id/cancel`), uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) for their semantic operations, and returns standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia links.

---

## Task 2: Lazy Loading Bundle-Size Measurement

Measured using `npm run build` (`vite build`) on `/frontend`:

| Build Variant | Main JS Bundle (`index-*.js`) | Gzip Size | Separate `DoctorPanel` Chunk |
| :--- | :--- | :--- | :--- |
| **Before** (`static import` of `DoctorPanel`) | `190.17 kB` | `60.21 kB` | None (bundled in main chunk) |
| **After** (`React.lazy` + `Suspense`) | `187.40 kB` | `59.94 kB` | `3.97 kB` (`1.64 kB` gzip) |

With `React.lazy`, `DoctorPanel` is split into its own chunk (`dist/assets/DoctorPanel-*.js`) and is downloaded over the network only when an authenticated `doctor` navigates to `/doctor`.

---

## Task 5(b): `node-cache` Response-Time Evidence (`GET /api/v1/doctors`)

Record your 3 `X-Cache: MISS` (first request / after `PATCH /api/v1/doctors/:id`) and 3 `X-Cache: HIT` response times from Postman against your MongoDB instance:

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| :--- | :--- | :--- |
| Run 1 | _e.g. 42 ms_ | _e.g. 4 ms_ |
| Run 2 | _e.g. 38 ms_ | _e.g. 3 ms_ |
| Run 3 | _e.g. 40 ms_ | _e.g. 3 ms_ |
| **Average** | **_Calculate avg_** | **_Calculate avg_** |

**Interpretation:** `X-Cache: HIT` responses are significantly faster than `MISS` responses because cached responses are served directly from Node.js in-process RAM in constant time without incurring MongoDB query execution, network round-trip latency, or BSON deserialization.

---

## Task 5(d): Horizontal Scaling Analysis (3 Backend Instances)

If MediSlot runs across 3 stateless Express instances behind a load balancer, in-process `node-cache` causes stale/inconsistent reads across instances (when Instance A invalidates its local cache on `PATCH /doctors/:id`, Instances B and C still serve stale doctor availability until their 60s TTL expires), and an in-process `EventEmitter` loses pending reminder events if that instance restarts and cannot distribute background jobs across workers. Similarly, an application-level `findOne` clash check followed by `create` suffers from a TOCTOU race condition when two patients simultaneously book the same slot on different instances. To preserve stateless service design, replace `node-cache` with a shared external **Redis** cache, replace the local `EventEmitter` with a durable distributed message queue such as **BullMQ (Redis)** or **RabbitMQ**, and enforce slot uniqueness at the database layer using a **MongoDB unique partial compound index** on `{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }` so MongoDB atomically rejects concurrent double-bookings.
