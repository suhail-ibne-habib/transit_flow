# AGENTS.md — Transit Flow

Guide for AI agents working on this repo. Follow these locked conventions unless the user explicitly overrides them.

## Product

Transit Flow is a **bus ticket booking** webapp with two surfaces:

- **Customer site** — register/login, search trips, pick seats, book, view My Tickets, print/download ticket
- **Admin panel** (`/admin`) — cities, routes (with fare), trips, counter issue-ticket, bookings list, light dashboard

No real payment gateway: booking creates a **confirmed** ticket (cash can be collected offline at the counter).

## Stack (locked)

| Layer | Choice |
|-------|--------|
| Frontend | React (Vite), **JavaScript only** (no TypeScript), Tailwind CSS, shadcn/ui |
| Backend | Express.js (JavaScript) |
| Database | MongoDB via Mongoose |
| Auth | betterauth.js |
| Tickets | Printable HTML/PDF page with unique ticket code |

Do **not** introduce TypeScript, a different auth library, or a different DB without an explicit user request.

## Context7 (required for up-to-date APIs)

Agents **must** use the **Context7 MCP** (`user-context7`) before writing or changing code that depends on a library, framework, SDK, or CLI — so implementations follow current docs, not stale training data.

**When (always for this stack):** React, Vite, Tailwind CSS, shadcn/ui, Express, Mongoose/MongoDB, betterauth.js, and any newly added package. Also for setup/config questions, upgrades, migrations, and library error messages.

**How:**

1. `resolve-library-id` — `libraryName` + a short relevance `query`
2. Pick the best match (official source, higher benchmark / reputation; version-specific ID when the repo pins a version)
3. `query-docs` — `libraryId` + one focused concept per call (`language: JavaScript` for this repo); split multi-topic questions into separate queries
4. Write or edit code using what Context7 returned

**Skip only for:** pure domain logic with no library API, edits that reuse APIs already present in this repo, general concepts/language syntax, everyday git/shell, or docs the user already pasted.

If Context7 is unavailable, has no match, or errors (including auth/quota), continue without it and state that current docs were not checked. Prefer Context7 over web search for library APIs.

Locked stack choices in this file still win over “newer alternatives” Context7 might suggest (e.g. do not switch away from betterauth or Mongoose unless the user asks).

## Project layout

```
transit_flow/
  client/          # Vite React + Tailwind + shadcn
  server/          # Express + Mongoose
    models/
    routes/
    middleware/
    controllers/
```

Key models: `User`, `City`, `Route`, `Trip`, `Booking`.

Shared seat helpers: generate standard layout seat IDs; compute taken seats for a trip.

## Domain model

Treat the business as: **Cities → Routes (with fare) → Trips → Bookings (with seat numbers)**.

### Cities

- Fields: `name`, `code` (optional), `isActive`
- Only **active** cities appear in customer origin/destination search
- Inactive = stop selling that platform without deleting history

### Routes + fare

**Fare lives on the route** (city A → city B), not on the city.

- Fields: `fromCity`, `toCity` (refs), `fare` (number, e.g. BDT), `estimatedDurationMinutes` (optional), `isActive`
- A → B and B → A can have different fares
- Both cities must be active **and** the route must be active to book

### Trips + seat map

A trip is “this route, leaving at this time, with this seat layout.”

- Fields: `route`, `departureAt`, `layout` (or layout key), `isActive` / `status`
- Customer/admin flow: origin → destination → date → trip → **seat map** → passenger details → confirm

**Seat map (v1):**

- Fixed **standard layout** for all buses (e.g. 10 rows × 4 seats: `1A 1B | aisle | 1C 1D` … `10A–10D` = 40 seats)
- No custom per-bus designer
- Taken seats = seat numbers on **confirmed** bookings for that trip
- User selects 1+ available seats; `totalFare = route.fare * selectedSeats.length`
- Server must reject booking if any selected seat is already taken (atomic check)
- Reuse the same seat map UI for customer booking and admin issue-ticket

### Bookings / tickets

- Fields: `user`, `trip`, `seatNumbers` (e.g. `["5A","5B"]`), `passengerName`, `passengerPhone`, `totalFare` (fare snapshot at booking time), `ticketCode` (unique), `bookedBy` (`customer` | `admin`), `status` (`confirmed` | `cancelled`)
- Snapshot fare so later route price changes do not rewrite old tickets
- Cancelling a booking frees those seats again
- Ticket shows seat numbers and unique code; support print / PDF download

### Roles

- `customer` | `admin`
- Seed one default admin user for demos
- Walk-in / counter: admin issues ticket linked to existing user if email/phone matches; otherwise create a lightweight customer account (email optional, phone required)

## Coding conventions

- **JavaScript only** — no `.ts` / `.tsx` in client or server
- Prefer clear, focused changes; match existing patterns once the scaffold exists
- Reuse shared seat helpers and the seat map component for both booking entry points
- Persist fare snapshot on booking create; never recompute historical ticket totals from current route fare
- Protect admin routes; customers only access their own bookings
- Confirm-on-book: creating a booking sets status to `confirmed` (no payment step)

## Explicitly out of scope (v1)

Do not implement unless the user asks:

- Online payments / refunds
- Multiple bus layout types / sleeper berths / gender-locked seats
- Custom drag-and-drop layout designer for admin
- Return / multi-city itineraries
- Live GPS / bus tracking
- SMS/email notifications (may be noted as future work in README)
- Distance-based fare formulas, fare matrices UI, or dynamic pricing

## Defaults locked

- Fare on **Route** (per corridor)
- One-way trips only
- Fixed standard seat map; bookings store exact seat numbers
- Confirm-on-book (no payment gateway)
- Printable ticket with unique code + seat numbers
