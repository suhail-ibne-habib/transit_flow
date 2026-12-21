# Client hooks & shared functions

Reference for React Query hooks and shared helpers under `client/src/lib/`. Use this when wiring customer or admin pages — do not re-fetch with ad-hoc `fetch` or duplicate formatters.

**Stack:** `@tanstack/react-query` + `api()` (cookie session). All hooks return the usual React Query result (`data`, `error`, `isPending`, `isFetching`, `mutate` / `mutateAsync`, etc.).

---

## How data flows

```
Page / component
  → hook (useX)
    → queryKey (cache identity)
    → api(path, options)  // credentials: 'include'
      → Express route
        → controller → Mongo
  → onSuccess (mutations only)
    → invalidateQueries(related keys)
    → UI refetches via React Query
```

| Layer | Path | Role |
|-------|------|------|
| Transport | `client/src/lib/api.js` | `fetch` + session cookies; throws `Error` with `.status` / `.data` |
| Cache keys | `client/src/lib/queries/keys.js` | Stable arrays so invalidation stays scoped |
| Hooks | `client/src/lib/queries/*.js` | `useQuery` / `useMutation` wrappers |
| Display | `client/src/lib/format.js` | Corridor, fare BDT, dates — shared by admin + customer |
| Seats (client) | `client/src/lib/seats.js` | Standard layout IDs for `SeatMap` |

---

## Shared infrastructure

### `api(path, options?)`

| | |
|--|--|
| **Why** | One place for cookie-session HTTP; consistent `{ error }` handling |
| **Where defined** | `client/src/lib/api.js` |
| **Who calls it** | Every query/mutation hook in `lib/queries/` |
| **Passes to** | Browser `fetch` → Vite proxy / Express (`/api/...`) |
| **Args** | `path` (string), `options`: `{ method, body, headers, ...fetchInit }` — `body` is JSON-stringified when present |
| **Returns** | Parsed JSON on success |
| **Throws** | `Error` with `.status`, `.data` when response not ok or body has `{ error: string }` |

### `queryKeys`

| | |
|--|--|
| **Why** | Stable cache identity; admin vs customer keys do not collide |
| **Where defined** | `client/src/lib/queries/keys.js` |
| **Who uses it** | All hooks + mutation `invalidateQueries` |

| Key | Shape | Used by |
|-----|--------|---------|
| `dashboard` | `['admin', 'dashboard']` | Admin dashboard |
| `cities.*` / `routes.*` / `trips.*` / `bookings.*` | `['admin', …]` | Admin CRUD |
| `activeCities` | `['cities', 'active']` | Customer city picker |
| `tripSearch(params)` | `['trips', 'search', params]` | Customer search |
| `tripSeats(tripId)` | `['trips', tripId, 'seats']` | Customer book + admin issue-ticket |
| `myBookings.all` | `['bookings', 'mine']` | Prefix invalidate for all “my” lists/details |
| `myBookings.list(params)` | `['bookings', 'mine', params]` | My Trips list |
| `myBookings.detail(idOrCode)` | `['bookings', 'mine', 'detail', idOrCode]` | Ticket detail |

---

## Customer / public hooks (Phase 8)

Auth note: cities, search, and seats are public. My Trips / create / cancel require a logged-in session (`requireAuth` on the server). Call create/cancel only behind `ProtectedRoute`.

### `useActiveCities(options?)`

| | |
|--|--|
| **Why** | Origin / destination dropdowns need only **active** cities |
| **Where defined** | `client/src/lib/queries/cities.js` |
| **Where it works** | Home search, book search form (public) |
| **Calls** | `GET /api/cities` |
| **Query key** | `queryKeys.activeCities` |
| **Args** | `options.enabled` (default `true`) |
| **Passes to UI** | `data.cities` — `{ _id, name, code?, isActive }[]` |
| **Invalidated when** | Admin `useCreateCity` / `useUpdateCity` succeed |

### `useSearchTrips(params, options?)`

| | |
|--|--|
| **Why** | Find bookable trips for a corridor + day |
| **Where defined** | `client/src/lib/queries/trips.js` |
| **Where it works** | Home / book results |
| **Calls** | `GET /api/trips/search?fromCity&toCity&date` |
| **Query key** | `queryKeys.tripSearch({ fromCity, toCity, date })` |
| **Args** | `params`: `{ fromCity, toCity, date }` — `date` is `YYYY-MM-DD`; query **disabled** until all three are set; `options.enabled` |
| **Passes to UI** | `data.route` (`fare`, `currency`, …), `data.trips` (populated route + cities) |
| **Invalidated when** | Customer book / cancel (`['trips', 'search']` prefix) |

### `useTripSeats(tripId, options?)`

| | |
|--|--|
| **Why** | Shared seat map data for customer confirm + admin counter |
| **Where defined** | `client/src/lib/queries/trips.js` |
| **Where it works** | `/book/:tripId`, admin Issue ticket |
| **Calls** | `GET /api/trips/:id/seats` |
| **Query key** | `queryKeys.tripSeats(tripId)` |
| **Args** | `tripId` (string); disabled if missing; `options.enabled` |
| **Passes to UI** | `data.seats`, `data.takenSeats`, `data.layout`, `data.availableCount` → feed `SeatMap` |
| **Invalidated when** | Create/cancel booking (customer or admin), admin trip update, issue-ticket |

### `useMyBookings(params?, options?)`

| | |
|--|--|
| **Why** | My Trips list for the signed-in user only |
| **Where defined** | `client/src/lib/queries/bookings.js` |
| **Where it works** | `/my-trips` (protected) |
| **Calls** | `GET /api/bookings` (+ optional `?status=confirmed\|cancelled`) |
| **Query key** | `queryKeys.myBookings.list(params)` |
| **Args** | `params.status?`; `options.enabled` |
| **Passes to UI** | `data.bookings`, `data.currency` (`BDT`) |
| **Requires** | Session cookie; 401 if logged out |

### `useMyBooking(idOrCode, options?)`

| | |
|--|--|
| **Why** | Ticket detail / print by Mongo id or ticket code (owner or admin) |
| **Where defined** | `client/src/lib/queries/bookings.js` |
| **Where it works** | Ticket detail / print routes (protected) |
| **Calls** | `GET /api/bookings/:idOrCode` |
| **Query key** | `queryKeys.myBookings.detail(idOrCode)` |
| **Args** | `idOrCode` string; disabled if empty; `options.enabled` |
| **Passes to UI** | `data.booking` (trip + route + cities populated), `data.currency` |

### `useCreateBooking()`

| | |
|--|--|
| **Why** | Customer confirm-on-book (no payment) |
| **Where defined** | `client/src/lib/queries/bookings.js` |
| **Where it works** | Seat + passenger confirm step (protected) |
| **Calls** | `POST /api/bookings` |
| **Pass into `mutate` / `mutateAsync`** | `{ tripId, seatNumbers, passengerName, passengerPhone }` |
| **Passes to server** | Same body → creates `confirmed` booking, `bookedBy: 'customer'` |
| **Returns** | `{ booking, currency }` |
| **On success invalidates** | All `myBookings`, that booking detail, `tripSeats(tripId)`, all `trips/search` |
| **Errors to handle in UI** | `409` seat conflict — refetch seats, clear conflicting selection |

### `useCancelMyBooking()`

| | |
|--|--|
| **Why** | Owner cancels own ticket; frees seats |
| **Where defined** | `client/src/lib/queries/bookings.js` |
| **Where it works** | My Trips / ticket detail (optional cancel UI) |
| **Calls** | `POST /api/bookings/:id/cancel` |
| **Pass into `mutate`** | `{ id }` — booking Mongo id |
| **On success invalidates** | Same customer cache set as create (list, detail, seats, search) |

---

## Admin hooks (Phase 7)

Defined alongside customer hooks in the same modules. All hit `/api/admin/*` and require an **admin** session.

| Hook | File | Calls | Pass into mutate | Invalidates | Used on |
|------|------|-------|------------------|-------------|---------|
| `useDashboard` | `dashboard.js` | `GET /api/admin/dashboard` | — | — | `/admin` |
| `useCities` | `cities.js` | `GET /api/admin/cities` | — | — | Cities page |
| `useCreateCity` | `cities.js` | `POST /api/admin/cities` | city fields | admin cities, `activeCities`, dashboard | Cities rail |
| `useUpdateCity` | `cities.js` | `PATCH /api/admin/cities/:id` | `{ id, …fields }` | admin cities, `activeCities`, dashboard, routes | Cities rail |
| `useRoutes` | `routes.js` | `GET /api/admin/routes` | — | — | Routes page |
| `useCreateRoute` | `routes.js` | `POST /api/admin/routes` | route fields | routes, dashboard | Routes rail |
| `useUpdateRoute` | `routes.js` | `PATCH /api/admin/routes/:id` | `{ id, … }` | routes, dashboard, admin trips | Routes rail |
| `useTrips(params)` | `trips.js` | `GET /api/admin/trips` | — | — | Trips, Issue ticket |
| `useCreateTrip` | `trips.js` | `POST /api/admin/trips` | trip fields | admin trips, dashboard | Trips rail |
| `useUpdateTrip` | `trips.js` | `PATCH /api/admin/trips/:id` | `{ id, … }` | admin trips, dashboard, `tripSeats(id)` | Trips rail |
| `useBookings(params)` | `bookings.js` | `GET /api/admin/bookings` | — | — | Bookings list |
| `useBooking(idOrCode)` | `bookings.js` | `GET /api/admin/bookings/:idOrCode` | — | — | Ticket inspector |
| `useIssueTicket` | `bookings.js` | `POST /api/admin/bookings` | `{ tripId, seatNumbers, passengerName, passengerPhone, email? }` | admin bookings, dashboard, `tripSeats` | Issue ticket |
| `useCancelBooking` | `bookings.js` | `POST /api/admin/bookings/:id/cancel` | `{ id }` | admin bookings, dashboard, `tripSeats` | Bookings inspector |

---

## Display helpers (`format.js`)

**Why:** One formatting layer for admin + customer — no copy-paste of corridor/fare/date strings in pages.

| Function | Args | Returns | Typical consumer |
|----------|------|---------|------------------|
| `formatFare(amount, currency?)` | number, default `'BDT'` | `"BDT 1,200"` or `"—"` | Tables, ticket, live total |
| `formatDate(value)` | Date / ISO string | weekday + date | Search results, My Trips |
| `formatTime(value)` | Date / ISO string | time only | Trip cards |
| `formatDateTime(value)` | Date / ISO string | short date + time | Admin tables, tickets |
| `corridorLabel(route)` | route with `fromCity` / `toCity` | `"Dhaka → Chittagong"` | Everywhere a corridor is shown |
| `toDatetimeLocalValue(value)` | Date / ISO | `YYYY-MM-DDTHH:mm` for `<input type="datetime-local">` | Admin trip editor |

---

## Seat helpers (`seats.js`)

**Why:** Client seat IDs must match server standard layout (10×4).

| Export | What it does | Who uses it |
|--------|----------------|-------------|
| `STANDARD_SEAT_IDS` / `generateStandardSeatIds()` | All `1A`…`10D` | Tests / validation |
| `getStandardSeatRows()` | Rows as `{ left: [A,B], right: [C,D] }` | `SeatMap` aisle layout |
| `LAYOUT_STANDARD` | `'standard'` layout key | Align with trip.layout |

`SeatMap` (`client/src/components/admin/SeatMap.jsx`) is shared: pass `takenSeats` + selected seats from the page; it does not call the API itself.

---

## Internal helpers (not exported for pages)

| Helper | File | Role |
|--------|------|------|
| `toQueryString(params)` | `trips.js`, `bookings.js` | Build `?a=1&b=2`, skip empty values |
| `tripIdFromBooking(booking)` | `bookings.js` | Resolve populated or raw `trip` id after mutate |
| `invalidateCustomerBookingCaches(qc, { tripId, idOrCode })` | `bookings.js` | Shared post-book/cancel invalidation for customer mutations |

---

## Quick “who calls what” map

| UI surface | Hooks | Formatters |
|------------|-------|------------|
| Home / search (public) | `useActiveCities`, `useSearchTrips` | `corridorLabel`, `formatFare`, `formatDateTime` |
| Seats + confirm (login) | `useTripSeats`, `useCreateBooking` | `formatFare`, `corridorLabel` |
| My Trips / ticket (login) | `useMyBookings`, `useMyBooking`, `useCancelMyBooking` | `corridorLabel`, `formatFare`, `formatDateTime` |
| Admin Issue ticket | `useTrips`, `useTripSeats`, `useIssueTicket` | same format helpers |
| Admin CRUD pages | `useCities` / `useRoutes` / `useTrips` / `useBookings` + create/update/cancel | same format helpers |

---

## Conventions

1. Prefer these hooks over raw `api()` in components (keeps keys + invalidation correct).
2. Never invent a second fare/date/corridor formatter — import from `@/lib/format`.
3. Customer booking mutations use `useCreateBooking` / `useCancelMyBooking`; admin uses `useIssueTicket` / `useCancelBooking` — different URLs and cache prefixes.
4. When adding a new hook: add a key in `keys.js`, wire invalidation, and add a row to this file.
