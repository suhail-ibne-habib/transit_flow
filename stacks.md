# stacks.md — Transit Flow locked stack

Single source of truth for technology choices. Product rules live in [AGENTS.md](./AGENTS.md); build order in [steps.md](./steps.md).

Do **not** swap languages, frameworks, auth, or database without an explicit user request. Locked choices here win over “newer alternatives” from docs or Context7.

## Locked stack

| Layer | Choice |
|-------|--------|
| Frontend | React (Vite), **JavaScript only** (no TypeScript), Tailwind CSS, shadcn/ui |
| Backend | Express.js (JavaScript) |
| Database | MongoDB via Mongoose |
| Auth | better-auth (email/password sessions) |
| Tickets | Printable HTML/PDF page with unique ticket code |
| Client data | `@tanstack/react-query` |
| Routing | `react-router-dom` |
| Lint | oxlint (`client`) |

## Monorepo layout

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

## Pinned packages (current)

Versions from `client/package.json` and `server/package.json` at time of writing — bump only deliberately.

### Client

| Package | Role |
|---------|------|
| `react` / `react-dom` ^19 | UI |
| `vite` ^8 | Bundler / dev server |
| `@vitejs/plugin-react` ^6 | React plugin |
| `tailwindcss` / `@tailwindcss/vite` ^4 | Styling |
| `radix-ui`, `class-variance-authority`, `clsx`, `tailwind-merge` | shadcn-style primitives |
| `lucide-react` | Icons |
| `@tanstack/react-query` ^5 | Server state / caching |
| `react-router-dom` ^7 | Client routes |
| `better-auth` ^1 | Auth client |
| `@playwright/test` ^1 | Browser e2e |
| `oxlint` | Lint |

### Server

| Package | Role |
|---------|------|
| `express` ^5 | HTTP API |
| `mongoose` ^9 | ODM |
| `mongodb` ^7 | Driver (better-auth adapter) |
| `better-auth` ^1 | Auth server |
| `cors`, `dotenv` | CORS + env |
| `nodemon` | Dev reload |

## Env vars (`server/.env`)

Copy from `server/.env.example`.

| Variable | Purpose |
|----------|---------|
| `PORT` | API port (default `5000`) |
| `CLIENT_ORIGIN` | CORS / trusted origin (default `http://localhost:5173`) |
| `MONGODB_URI` | MongoDB connection string |
| `BETTER_AUTH_SECRET` | Auth secret |
| `BETTER_AUTH_URL` | Auth base URL (API origin) |
| `ADMIN_EMAIL` | Seeded demo admin email |
| `ADMIN_PASSWORD` | Seeded demo admin password |
| `ADMIN_NAME` | Seeded demo admin display name |

Client talks to the API via Vite proxy (`/api` → `:5000`) and `credentials: 'include'` cookies — no separate client auth secret in v1.

## Dev / verify commands

From repo root:

```bash
npm run install:all
npm run dev:server    # http://localhost:5000
npm run dev:client    # http://localhost:5173
```

| Kind | Command |
|------|---------|
| API health | `GET /api/health` |
| API smoke | Server running, then `npm run smoke --prefix server` |
| Client lint | `npm run lint --prefix client` |
| Playwright e2e | `npm run test:e2e --prefix client` (client + server reachable) |

## Design & docs

| Doc | Owns |
|-----|------|
| [AGENTS.md](./AGENTS.md) | Product rules, domain, auth gate, agent conventions |
| [steps.md](./steps.md) | Ordered build phases / micro-steps |
| [transitflow_design_system.md](./transitflow_design_system.md) | Tokens, typography, UI language |
| `client/design-references/` | HTML / screenshot mocks (home, booking, profile, admin) |

## Context7

Agents must use Context7 (`user-context7`) before writing or changing library-dependent code. See [AGENTS.md](./AGENTS.md#context7-required-for-up-to-date-apis). Stack locks in this file still override suggested migrations away from better-auth, Mongoose, or JavaScript.
