# steps.md — Transit Flow build plan

Ordered implementation steps from [AGENTS.md](./AGENTS.md). Stack detail: [stacks.md](./stacks.md). Language: JavaScript only (no TypeScript).

**Current focus: Phase 8 — Customer frontend** (through 8.7 ✅). Phases 0–8 complete. Design: [transitflow_design_system.md](./transitflow_design_system.md) + `client/design-references/` (`home.html`, `customer_booking.html`, `user_profile.html`). Caching: `@tanstack/react-query` + global `useIsFetching` loading bar.

**Auth gate (locked):** search may be public; seats/confirm + My Trips require login. Redirect to `/login` (→ register) with return URL if not signed in.

---

## Phase 0 — Scaffold ✅

1. ~~Create monorepo layout: `client/` (Vite React JS) and `server/` (Express JS).~~
2. ~~Wire Tailwind + shadcn/ui in `client/`.~~
3. ~~Set up Express entry, env config (`MONGODB_URI`, auth secrets, ports), CORS, JSON body parser.~~
4. ~~Connect MongoDB with Mongoose; add a health check route.~~
5. ~~Add root README with run instructions (dev client + server). Do **not** implement out-of-scope v1 features listed in AGENTS.md.~~

---

## Phase 1 — Auth & roles ✅

6. ~~Integrate **better-auth** (email/password).~~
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

## Phase 7 — Admin panel UI ✅

Nav labels: **Bookings · Routes · Trips · Cities** (no Settings). Dashboard at `/admin`. Match design refs; drop SSO, pending status, payment/check-in, revenue %, coach assignment.

### 7.1 Foundation

27. ~~Map design-system light tokens + fonts (Mulish, Instrument Sans, Spline Sans Mono) in `client/src/index.css`.~~
28. ~~Install `@tanstack/react-query`; create `QueryClient` (`staleTime` ~30s, `retry: 1`); wrap app in `QueryClientProvider` from `main.jsx`.~~
29. ~~Add `client/src/lib/api.js` — `fetch` with `credentials: 'include'`; throw on `{ error }` bodies.~~
30. ~~Add resource query/mutation modules (cities, routes, trips, bookings, dashboard) with stable query keys; mutations invalidate related keys.~~
31. ~~Add `GlobalFetchingBar` driven by `useIsFetching()` (thin top progress strip in admin chrome).~~
32. ~~Add shadcn primitives as needed (Input, Label, Table, Badge, Select, Sheet/Dialog, Skeleton) — JS only.~~

### 7.2 Admin shell & routing

33. ~~Build `AdminLayout`: left sidebar (logo, nav active states, user + sign out), main `Outlet`, optional cobalt right rail slot.~~
34. ~~Nest admin routes under `/admin` (all `requireAdmin`); hide customer `AppNav` on `/admin/*`.~~
35. ~~Routes:~~
    - ~~`/admin` — dashboard~~
    - ~~`/admin/bookings` — list + ticket inspector~~
    - ~~`/admin/bookings/issue` — counter issue-ticket~~
    - ~~`/admin/routes` — routes CRUD~~
    - ~~`/admin/trips` — trips CRUD~~
    - ~~`/admin/cities` — cities CRUD~~
36. ~~When login redirect `from` starts with `/admin`, restyle `LoginPage` toward split “Admin Console” reference (no SSO / forgot-password).~~

### 7.3 Dashboard + Cities

37. ~~Dashboard: `GET /api/admin/dashboard` → stat cards (`counts`) + recent bookings table; CTA → Issue ticket.~~
38. ~~Cities page: list/search; create/edit cobalt rail (`name`, `code`, `isActive`); wire `GET/POST/PATCH /api/admin/cities`.~~
39. ~~Page-level skeletons when `isPending` and no cache; mutation button pending states.~~

### 7.4 Routes + Trips

40. ~~Routes page: table (corridor, fare BDT, duration, status); editor rail (city selects, fare, duration, `isActive`); `GET/POST/PATCH /api/admin/routes`.~~
41. ~~Trips page: table (corridor, `departureAt`, layout, status, active); editor rail (route, datetime, status, active); filters via existing query params; `GET/POST/PATCH /api/admin/trips`.~~

### 7.5 Bookings + Ticket Inspector

42. ~~Bookings list: tabs All / Confirmed / Cancelled (no Pending); search `q`; columns ticketCode, passenger, route & time, seats, fare, status.~~
43. ~~Ticket Inspector rail: selected booking detail (list cache or `GET /api/admin/bookings/:idOrCode`); ticket card UI (no payment block).~~
44. ~~Cancel: `POST /api/admin/bookings/:id/cancel` → invalidate bookings + dashboard (+ seats if inspector trip open).~~

### 7.6 SeatMap + Issue ticket

45. ~~Shared `SeatMap` component (standard 10×4); states available / selected (amber) / sold (cobalt); client seat ID helper aligned with server layout.~~
46. ~~Issue-ticket flow: pick trip → `GET /api/trips/:id/seats` → select seats → passenger name/phone (+ optional email) → `POST /api/admin/bookings`.~~
47. ~~On success: show `customerCreated` if needed; navigate or open inspector for new ticket; invalidate bookings/dashboard/seats.~~

### 7.7 Phase 7 polish (admin only)

48. ~~Empty and error states on all admin list/editor screens.~~
49. ~~Confirm v1 exclusions stay out of admin UI: SSO, Settings, payments, check-in, multi-layout designer.~~

---

## Phase 8 — Customer frontend

Login/register first for booking. Design refs: `home.html`, `customer_booking.html`, `user_profile.html`. Reuse `SeatMap`, `api.js`, format helpers, and `ProtectedRoute`.

### 8.0 Docs / alignment ✅

50. ~~Document login-first auth gate in [AGENTS.md](./AGENTS.md); add [stacks.md](./stacks.md); expand this phase into micro-steps.~~

### 8.1 Foundation (readable structure) ✅

51. ~~Add customer-facing query modules under `client/src/lib/queries/` (or shared modules with clear keys):~~
    - ~~Active cities list — `useActiveCities` → `GET /api/cities`~~
    - ~~Trip search — `useSearchTrips` → `GET /api/trips/search`~~
    - ~~Trip seats — existing `useTripSeats` → `GET /api/trips/:id/seats`~~
    - ~~My bookings — `useMyBookings` / `useMyBooking` / `useCreateBooking` / `useCancelMyBooking`~~
52. ~~Stable React Query keys in `keys.js` (`activeCities`, `tripSearch`, `tripSeats`, `myBookings`); mutations invalidate seats + my bookings (+ trip search).~~
53. ~~Reuse shared `client/src/lib/format.js` (corridor, fare BDT, datetime) — no page-local copies.~~
54. ~~No extra customer layout: `AppNav` is enough for home / book / My Trips chrome (avoid a second admin-style shell).~~

### 8.2 Reusable customer chrome & routes ✅

55. ~~Evolve **`AppNav`** into a maintainable customer nav component:~~
    - ~~Links: Home, Tickets & Fares (or Book), **My Trips** (visible when session exists)~~
    - ~~Auth cluster: Log in / Register when signed out; display name + Log out when signed in~~
    - ~~Keep hidden on `/admin/*`~~
56. ~~Extract small reusable pieces if the file grows (e.g. `CustomerNavLinks`, auth actions) — keep one composition matching design refs.~~
57. ~~Wire routes in `App.jsx`:~~
    - ~~Public: `/` (home + search entry), `/book` (search results) as needed~~
    - ~~Protected: `/book/:tripId` (seats + confirm), `/my-trips`, ticket print/detail route (`/tickets/:idOrCode`)~~
58. ~~Ensure catch-all and admin nesting stay correct; customer pages do not use `AdminLayout`.~~

### 8.3 Auth gate ✅

59. ~~Wrap seat/confirm, My Trips, and owner ticket routes in existing `ProtectedRoute`.~~
60. ~~Preserve **full** return URL in `state.from` (`pathname` + `search`) so trip/date context survives login.~~
61. ~~Register page: add optional **phone** field via better-auth `additionalFields`; after register, navigate to `from` like login.~~
62. ~~Soft UX: booking CTA when signed out can say “Sign in to continue” before redirect.~~
63. ~~Confirm no guest `POST /api/bookings` path is added on the client.~~

### 8.4 Home + search (public) ✅

64. ~~Rebuild `HomePage` toward `home.html`: brand-forward hero + search form (origin, destination, date) using active cities API.~~
65. ~~On submit, navigate to results with query params (or inline results) — keep URL shareable.~~
66. ~~Trip results list from search API: loading skeleton, empty state, error state.~~
67. ~~Selecting a trip navigates to seats step (`/book/:tripId` …); auth gate applies there if not logged in.~~

### 8.5 Seats + confirm (protected) ✅

68. ~~Seats page: load trip summary + `GET /api/trips/:id/seats`; reuse shared **`SeatMap`**.~~
69. ~~Passenger form (`passengerName`, `passengerPhone`); prefill from session name/phone when available.~~
70. ~~Show live total: `route.fare * selectedSeats.length` with BDT.~~
71. ~~Confirm button: disable when no seats / invalid form; call `POST /api/bookings` with credentials.~~
72. ~~Handle `409` seat conflicts: show message, refetch seats, clear conflicting selection.~~
73. ~~On success: invalidate seats/bookings queries; navigate to ticket detail or My Trips with the new `ticketCode`.~~

### 8.6 My Trips + ticket (protected) ✅

74. ~~Build **My Trips** page from `user_profile.html`: upcoming / past (or confirmed / cancelled) from `GET /api/bookings`.~~
75. ~~Trip cards: corridor, departure, seats, fare, ticket code, status — link to ticket detail.~~
76. ~~Skip loyalty points, SMS/email preference toggles, and other mock-only blocks unless backed by an API.~~
77. ~~Ticket detail / print-download page: unique code + seats + trip info; print-friendly CSS (and PDF download if already patterned).~~
78. ~~Optional: cancel own confirmed booking via existing cancel API + confirm dialog; free seats via invalidation.~~

### 8.7 Customer polish ✅

79. ~~Empty and error states on all new customer screens (search, seats, My Trips, ticket).~~
80. ~~Ensure customer fetches drive the global fetching bar (`useIsFetching`) — `GlobalFetchingBar` mounted once in `AppShell` (fixed top).~~
81. ~~Confirm v1 exclusions stay out: guest checkout, payments, forgot-password, claim walk-in, SSO.~~
82. ~~Manual smoke path: register → search → book → My Trips → open ticket (`npm run smoke --prefix server`; Playwright later via playwright-e2e if requested).~~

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
| Online auth | Login/register **before** seats/confirm; walk-in ≠ self-serve login |

## Suggested build order (short)

`scaffold → auth/roles → models + seats → admin CRUD APIs → search/book APIs → tickets/cancel APIs → counter issue APIs → API polish → admin panel UI → **customer frontend (Phase 8)**`
