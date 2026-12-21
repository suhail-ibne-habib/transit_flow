# steps.md — Transit Flow build plan

Ordered implementation steps from [AGENTS.md](./AGENTS.md). Stack is locked: React (Vite) + JS, Tailwind, shadcn/ui, Express, MongoDB/Mongoose, betterauth.js. No TypeScript.

---

## Phase 0 — Scaffold ✅

1. ~~Create monorepo layout: `client/` (Vite React JS) and `server/` (Express JS).~~
2. ~~Wire Tailwind + shadcn/ui in `client/`.~~
3. ~~Set up Express entry, env config (`MONGODB_URI`, auth secrets, ports), CORS, JSON body parser.~~
4. ~~Connect MongoDB with Mongoose; add a health check route.~~
5. ~~Add root README with run instructions (dev client + server). Do **not** implement out-of-scope v1 features listed in AGENTS.md.~~

---

## Phase 1 — Auth & roles

6. Integrate **betterauth.js** (email/password or equivalent supported by betterauth).
7. Extend user model/session with role: `customer` | `admin`.
8. Seed one default **admin** user for demos.
9. Add Express middleware: `requireAuth`, `requireAdmin`.
10. Client: register, login, logout, session-aware nav; protect `/admin` routes.

---

## Phase 2 — Domain models & seat helpers

11. Implement Mongoose models:
    - **City** — `name`, `code` (optional), `isActive`
    - **Route** — `fromCity`, `toCity`, `fare`, `estimatedDurationMinutes` (optional), `isActive`
    - **Trip** — `route`, `departureAt`, `layout` (or layout key), `isActive` / `status`
    - **Booking** — `user`, `trip`, `seatNumbers`, `passengerName`, `passengerPhone`, `totalFare` (snapshot), `ticketCode` (unique), `bookedBy` (`customer` | `admin`), `status` (`confirmed` | `cancelled`)
12. Shared seat helpers (usable by server; mirror IDs on client if needed):
    - Generate standard layout seat IDs (10×4: `1A 1B | aisle | 1C 1D` … `10A–10D` = 40 seats)
    - Compute taken seats for a trip from **confirmed** bookings
13. Seed a few active cities, routes (with fares), and upcoming trips for demos.

---

## Phase 3 — Admin API & panel (data setup)

14. Admin CRUD APIs (all behind `requireAdmin`):
    - Cities — create/list/update; toggle `isActive`
    - Routes — create/list/update; set fare; toggle `isActive`; validate cities exist
    - Trips — create/list/update; attach route + `departureAt`; toggle active/status
15. Admin UI at `/admin`:
    - Light dashboard (counts: cities, routes, trips, recent bookings)
    - Cities / Routes / Trips management screens
16. Enforce: only active cities + active routes appear in bookable flows later.

---

## Phase 4 — Search, seat map & booking (core)

17. Public/customer APIs:
    - List **active** cities (origin/destination)
    - Search trips: origin + destination + date → active trips on matching active route
    - Trip seat availability: layout + taken seat IDs
18. Booking create API (confirm-on-book):
    - Validate trip/route/cities active
    - Validate selected seats exist in standard layout and are free
    - **Atomic** reject if any seat already taken
    - `totalFare = route.fare * selectedSeats.length` — snapshot on booking
    - Generate unique `ticketCode`; set `status: confirmed`, `bookedBy: customer`
19. Shared **SeatMap** UI component (customer + admin reuse):
    - Show available / taken / selected; multi-select 1+ seats
20. Customer booking flow UI:
    - Origin → destination → date → trip list → seat map → passenger details → confirm
    - No payment step

---

## Phase 5 — My Tickets & printable ticket

21. Customer APIs: list own bookings; get booking by id/code (owner only).
22. Cancel booking (owner or admin): set `cancelled`; seats become available again.
23. **My Tickets** page: list tickets with status, seats, fare, trip summary.
24. Ticket view page: unique code, seats, passenger, trip/route, fare snapshot; print CSS + PDF download.

---

## Phase 6 — Admin counter issue-ticket & bookings

25. Admin issue-ticket flow (reuse SeatMap + booking create path):
    - Pick trip → seats → passenger name/phone (email optional)
    - Link to existing user if email/phone matches; else create lightweight customer (phone required)
    - `bookedBy: admin`, `status: confirmed`
26. Admin bookings list: filter/search; view details; cancel if needed.

---

## Phase 7 — Polish & verify

27. Authz audit: customers only see own bookings; admin routes locked; booking seat race covered.
28. Empty/error states on search, seat map, and forms; consistent fare display (e.g. BDT).
29. End-to-end smoke:
    - Admin seeds city → route (fare) → trip
    - Customer books seats → sees My Tickets → prints ticket
    - Counter issues walk-in ticket
    - Cancel frees seats; rebook same seats works
30. Confirm v1 exclusions stay out: payments, multi-layout designer, returns, GPS, SMS/email, dynamic pricing.

---

## Locked defaults (do not drift)

| Decision | Value |
|----------|--------|
| Fare | On **Route** (per corridor) |
| Trips | One-way only |
| Seats | Fixed standard map; store exact seat numbers |
| Booking | Confirm-on-book (no gateway) |
| Ticket | Unique code + seat numbers; printable/PDF |
| Language | JavaScript only (no `.ts` / `.tsx`) |

## Suggested build order (short)

`scaffold → auth/roles → models + seats → admin CRUD → search/book → tickets → counter issue → polish`
