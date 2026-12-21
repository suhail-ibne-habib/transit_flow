# steps.md — Transit Flow build plan

Ordered implementation steps from [AGENTS.md](./AGENTS.md). Stack is locked: React (Vite) + JS, Tailwind, shadcn/ui, Express, MongoDB/Mongoose, betterauth.js. No TypeScript.

**Current focus: backend APIs are solid.** Phase 6 (API polish & verify) is done — frontend work in Deferred stays next.

---

## Phase 0 — Scaffold ✅

1. ~~Create monorepo layout: `client/` (Vite React JS) and `server/` (Express JS).~~
2. ~~Wire Tailwind + shadcn/ui in `client/`.~~
3. ~~Set up Express entry, env config (`MONGODB_URI`, auth secrets, ports), CORS, JSON body parser.~~
4. ~~Connect MongoDB with Mongoose; add a health check route.~~
5. ~~Add root README with run instructions (dev client + server). Do **not** implement out-of-scope v1 features listed in AGENTS.md.~~

---

## Phase 1 — Auth & roles ✅

6. ~~Integrate **betterauth.js** (email/password or equivalent supported by betterauth).~~
7. ~~Extend user model/session with role: `customer` | `admin`.~~
8. ~~Seed one default **admin** user for demos.~~
9. ~~Add Express middleware: `requireAuth`, `requireAdmin`.~~
10. ~~Client: register, login, logout, session-aware nav; protect `/admin` routes.~~

---

## Phase 2 — Domain models & seat helpers ✅

11. ~~Implement Mongoose models:~~
    - ~~**City** — `name`, `code` (optional), `isActive`~~
    - ~~**Route** — `fromCity`, `toCity`, `fare`, `estimatedDurationMinutes` (optional), `isActive`~~
    - ~~**Trip** — `route`, `departureAt`, `layout` (or layout key), `isActive` / `status`~~
    - ~~**Booking** — `user`, `trip`, `seatNumbers`, `passengerName`, `passengerPhone`, `totalFare` (snapshot), `ticketCode` (unique), `bookedBy` (`customer` | `admin`), `status` (`confirmed` | `cancelled`)~~
12. ~~Shared seat helpers (server-side):~~
    - ~~Generate standard layout seat IDs (10×4: `1A 1B | aisle | 1C 1D` … `10A–10D` = 40 seats)~~
    - ~~Compute taken seats for a trip from **confirmed** bookings~~
13. ~~Seed a few active cities, routes (with fares), and upcoming trips for demos.~~

---

## Phase 3 — Admin CRUD APIs ✅

14. ~~Admin CRUD APIs (all behind `requireAdmin`):~~
    - ~~Cities — create/list/update; toggle `isActive`~~
    - ~~Routes — create/list/update; set fare; toggle `isActive`; validate cities exist~~
    - ~~Trips — create/list/update; attach route + `departureAt`; toggle active/status~~
15. ~~Enforce in APIs: only active cities + active routes are bookable (inactive excluded from search/book endpoints).~~
    - ~~Shared helpers: `findBookableRoute`, `assertTripBookable` in `server/src/utils/bookability.js` (used by Phase 4 search/book).~~

---

## Phase 4 — Search & booking APIs ✅

16. ~~Public/customer APIs:~~
    - ~~List **active** cities (origin/destination)~~
    - ~~Search trips: origin + destination + date → active trips on matching active route~~
    - ~~Trip seat availability: layout + taken seat IDs~~
17. ~~Booking create API (confirm-on-book):~~
    - ~~Validate trip/route/cities active~~
    - ~~Validate selected seats exist in standard layout and are free~~
    - ~~**Atomic** reject if any seat already taken~~
    - ~~`totalFare = route.fare * selectedSeats.length` — snapshot on booking~~
    - ~~Generate unique `ticketCode`; set `status: confirmed`, `bookedBy: customer`~~
18. ~~Customer booking APIs: list own bookings; get booking by id/code (owner only).~~
19. ~~Cancel booking (owner or admin): set `cancelled`; seats become available again.~~

---

## Phase 5 — Admin counter & bookings APIs ✅

20. ~~Admin issue-ticket API:~~
    - ~~Trip + seats + passenger name/phone (email optional)~~
    - ~~Link to existing user if email/phone matches; else create lightweight customer (phone required)~~
    - ~~`bookedBy: admin`, `status: confirmed`~~
21. ~~Admin bookings list API: filter/search; view details; cancel if needed.~~
22. ~~Optional light dashboard stats API (counts: cities, routes, trips, recent bookings).~~

---

## Phase 6 — API polish & verify ✅

23. ~~Authz audit: customers only see own bookings; admin routes locked; booking seat race covered.~~
    - ~~Own-booking filters + owner checks on get/cancel; all `/api/admin/*` behind `requireAdmin`.~~
    - ~~Seat race: `SeatOccupancy` unique `(trip, seatNumber)` claimed inside the booking transaction.~~
24. ~~Consistent error responses and fare display units (e.g. BDT) in API payloads.~~
    - ~~`{ error: string }` via shared handler + 404; `currency: 'BDT'` from `constants.js` on fare payloads.~~
25. ~~End-to-end API smoke (curl/Postman or similar):~~
    - ~~`npm run smoke` → `server/scripts/smoke-api.js`~~
    - ~~Admin creates city → route (fare) → trip~~
    - ~~Customer books seats → lists own bookings → fetches ticket by code~~
    - ~~Counter issues walk-in ticket~~
    - ~~Cancel frees seats; rebook same seats works~~
26. ~~Confirm v1 exclusions stay out: payments, multi-layout designer, returns, GPS, SMS/email, dynamic pricing.~~

---

## Deferred — Frontend (after APIs are solid)

Do **not** start these until backend phases above are done:

- Admin UI at `/admin` (dashboard, cities/routes/trips management)
- Shared **SeatMap** component (customer + admin reuse)
- Customer booking flow UI (origin → destination → date → trip → seats → confirm)
- **My Tickets** page + printable ticket / PDF download
- Admin counter issue-ticket UI + bookings list screens
- Empty/error states and UI polish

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

`scaffold → auth/roles → models + seats → admin CRUD APIs → search/book APIs → tickets/cancel APIs → counter issue APIs → API polish` → *(then frontend)*
