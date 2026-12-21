# Transit Flow

Bus ticket booking webapp: customer search/book/print tickets, plus an admin panel for cities, routes (with fare), trips, and counter issue-ticket.

Confirm-on-book (no payment gateway). Stack detail: [stacks.md](./stacks.md). Product rules: [AGENTS.md](./AGENTS.md). Build order: [steps.md](./steps.md).

## Stack

See [stacks.md](./stacks.md) for packages, env, and commands. Summary:

| Layer | Choice |
|-------|--------|
| Frontend | React (Vite), JavaScript, Tailwind CSS, shadcn/ui |
| Backend | Express.js (JavaScript) |
| Database | MongoDB via Mongoose |
| Auth | better-auth |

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

Demo admin (seeded on API start): `admin@transitflow.local` / `Admin12345!`

## Env vars (`server/.env`)

| Variable | Purpose |
|----------|---------|
| `PORT` | API port (default `5000`) |
| `CLIENT_ORIGIN` | CORS origin (default `http://localhost:5173`) |
| `MONGODB_URI` | MongoDB connection string |
| `BETTER_AUTH_SECRET` | Auth secret |
| `BETTER_AUTH_URL` | Auth base URL (API origin) |
| `ADMIN_EMAIL` | Seeded demo admin email |
| `ADMIN_PASSWORD` | Seeded demo admin password |
| `ADMIN_NAME` | Seeded demo admin display name |

## Out of scope (v1)

Online payments/refunds, custom seat-layout designer, return/multi-city itineraries, live GPS, SMS/email notifications, dynamic pricing.
