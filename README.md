# Transit Flow

Bus ticket booking webapp: customer search/book/print tickets, plus an admin panel for cities, routes (with fare), trips, and counter issue-ticket.

Confirm-on-book (no payment gateway). Stack is locked in [AGENTS.md](./AGENTS.md); build order is in [steps.md](./steps.md).

## Stack

| Layer | Choice |
|-------|--------|
| Frontend | React (Vite), JavaScript, Tailwind CSS, shadcn/ui |
| Backend | Express.js (JavaScript) |
| Database | MongoDB via Mongoose |
| Auth | betterauth.js (Phase 1) |

## Project layout

```
transit_flow/
  client/          # Vite React + Tailwind + shadcn
  server/          # Express + Mongoose
    src/
      models/
      routes/
      middleware/
      controllers/
```

## Prerequisites

- Node.js 20+
- MongoDB running locally (or a reachable URI)

## Setup

```bash
# from repo root
npm run install:all

# copy env and edit if needed
cp server/.env.example server/.env
```

Default `MONGODB_URI` is `mongodb://127.0.0.1:27017/transit_flow`.

## Run (dev)

Two terminals:

```bash
# API — http://localhost:5000
npm run dev:server

# Client — http://localhost:5173 (proxies /api → :5000)
npm run dev:client
```

Health check: [http://localhost:5000/api/health](http://localhost:5000/api/health)

## Env vars (`server/.env`)

| Variable | Purpose |
|----------|---------|
| `PORT` | API port (default `5000`) |
| `CLIENT_ORIGIN` | CORS origin (default `http://localhost:5173`) |
| `MONGODB_URI` | MongoDB connection string |
| `BETTER_AUTH_SECRET` | Auth secret (used from Phase 1) |
| `BETTER_AUTH_URL` | Auth base URL (used from Phase 1) |

## Out of scope (v1)

Online payments/refunds, custom seat-layout designer, return/multi-city itineraries, live GPS, SMS/email notifications, dynamic pricing.
