# LeadDesk Mini

A small lead-capture product built on the MERN stack (MongoDB, Express, React, Node.js).

- **Public landing page** — a lead form (name, email, budget range, message) with client-side
  and server-side validation.
- **Persistent storage** — submissions are saved to MongoDB via Mongoose.
- **Admin console** (`/admin`) — lists all leads with search and a New / Contacted / Closed
  status toggle.

The frontend uses a distinctive "control console" visual style: dark glassy panels with
subtle 3D tilt-on-hover, an amber signal accent, and a side rail navigation bar that expands
into labeled links on hover (collapses to icons-only otherwise, and becomes a top bar on
mobile).

---

## Project structure

```
leaddesk-mini/
├── backend/                  Express + MongoDB API
│   ├── config/
│   │   └── db.js             Mongoose connection setup
│   ├── controllers/
│   │   └── leadController.js Business logic for lead CRUD
│   ├── models/
│   │   └── Lead.js           Mongoose schema (name, email, budgetRange, message, status)
│   ├── routes/
│   │   └── leadRoutes.js     /api/leads routes + express-validator rules
│   ├── app.js                Express app factory (no DB connect / listen — used by tests too)
│   ├── server.js             Entry point: connects DB, starts the HTTP server
│   ├── test-api.js           Self-contained integration test suite (mocks the DB layer)
│   ├── .env.example          Environment variable template
│   └── package.json
│
├── frontend/                  React (Vite) client
│   ├── src/
│   │   ├── api/
│   │   │   └── leads.js       Axios client for the leads API
│   │   ├── components/
│   │   │   ├── SideRail.jsx / .css     Hover-expand side navigation
│   │   │   ├── ConsolePanel.jsx / .css 3D tilt panel wrapper
│   │   │   ├── FormField.jsx / .css    Labeled input with validation LED
│   │   │   └── StatusToggle.jsx / .css New/Contacted/Closed pill toggle
│   │   ├── pages/
│   │   │   ├── Landing.jsx / .css      Public lead capture page ("/")
│   │   │   └── Admin.jsx / .css        Admin lead list ("/admin")
│   │   ├── styles/
│   │   │   └── tokens.css              Design tokens: color, type, shadows
│   │   ├── App.jsx / .css              App shell + routes
│   │   └── main.jsx                    React entry point
│   ├── index.html
│   ├── vite.config.js         Dev server + /api proxy to the backend
│   ├── .env.example
│   └── package.json
│
└── README.md                  This file
```

---

## Prerequisites

- Node.js 18+ and npm
- A MongoDB database — any of these work:
  - A local MongoDB instance (`mongodb://127.0.0.1:27017/leaddesk_mini`)
  - A free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

---

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env and set MONGO_URI to your MongoDB connection string
npm start          # production
# or
npm run dev         # auto-restarts on file changes (requires nodemon, included in devDependencies)
```

The API runs on `http://localhost:5000` by default. Health check: `GET /api/health`.

### 2. Frontend

In a separate terminal:

```bash
cd frontend
npm install
cp .env.example .env
# VITE_API_URL defaults to http://localhost:5000/api — adjust if your backend runs elsewhere
npm run dev
```

The app runs on `http://localhost:5173`. The dev server proxies `/api/*` requests to
`http://localhost:5000` (see `vite.config.js`), so the app works even without setting
`VITE_API_URL` explicitly during local development.

- Public landing page: `http://localhost:5173/`
- Admin console: `http://localhost:5173/admin`

### 3. Production build

```bash
cd frontend
npm run build       # outputs static files to frontend/dist
npm run preview      # serve the production build locally to sanity-check it
```

Deploy `frontend/dist` to any static host (Vercel, Netlify, S3, etc.) and point
`VITE_API_URL` (set at build time) at your deployed backend.

---

## API reference

| Method | Route                     | Description                                  |
|--------|---------------------------|-----------------------------------------------|
| GET    | `/api/health`             | Health check                                  |
| POST   | `/api/leads`               | Create a lead (public, validated)             |
| GET    | `/api/leads`               | List leads — supports `?search=` and `?status=` |
| PATCH  | `/api/leads/:id/status`    | Update a lead's status                        |
| DELETE | `/api/leads/:id`           | Delete a lead                                 |

Validation rules (enforced both client-side in React and server-side via
`express-validator` + the Mongoose schema):

- **name** — required, 2–100 characters
- **email** — required, valid email format
- **budgetRange** — required, one of `under-1k`, `1k-5k`, `5k-10k`, `10k-25k`, `25k-plus`
- **message** — required, 10–2000 characters
- **status** — one of `New`, `Contacted`, `Closed` (defaults to `New`)

---

## Testing

The backend includes a self-contained integration test suite that exercises the full
route → validation → controller pipeline against an in-memory mock of the Mongoose model
(no live database required):

```bash
cd backend
npm install
node test-api.js
```

This covers: health check, validation rejection (missing fields, bad email, bad budget
range), lead creation, listing, search, status filtering, status updates (including
rejection of invalid status values), deletion, and 404 handling — 13 checks in total.

---

## Notes on the design

- **Palette**: near-black graphite base (`#0b0e14`) with layered panel surfaces, a warm
  amber signal color (`#ff9f4a`) as the single accent, and blue/green/amber status colors
  tied directly to the New / Contacted / Closed states used in the admin console.
- **Type**: Space Grotesk for display/headings, Inter for body text.
- **Signature element**: form fields have a small LED indicator that goes from idle → red
  (invalid) → green (valid) as you type, echoing the same status-light language used for
  leads in the admin view.
- **Side rail**: fixed to the left edge, shows icons only at rest and expands to full
  labels on hover with a subtle 3D rotation; collapses into a horizontal top bar on
  narrow/mobile viewports.
