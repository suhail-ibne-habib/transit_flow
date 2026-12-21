/**
 * Stable React Query keys.
 * Admin keys are prefixed with `admin`; customer/public keys use resource roots
 * (`cities`, `trips`, `bookings`) so invalidation stays scoped.
 */
export const queryKeys = {
  dashboard: ['admin', 'dashboard'],
  cities: {
    all: ['admin', 'cities'],
    detail: (id) => ['admin', 'cities', id],
  },
  routes: {
    all: ['admin', 'routes'],
    detail: (id) => ['admin', 'routes', id],
  },
  trips: {
    all: (params = {}) => ['admin', 'trips', params],
    detail: (id) => ['admin', 'trips', id],
  },
  bookings: {
    list: (params = {}) => ['admin', 'bookings', params],
    detail: (idOrCode) => ['admin', 'bookings', 'detail', idOrCode],
  },

  /** Public active cities for origin/destination pickers. */
  activeCities: ['cities', 'active'],

  /** Customer trip search: fromCity + toCity + date (YYYY-MM-DD). */
  tripSearch: (params = {}) => ['trips', 'search', params],

  /** Seat map + taken seats (shared by customer book + admin issue-ticket). */
  tripSeats: (tripId) => ['trips', tripId, 'seats'],

  /** Authenticated customer “My Trips” / ticket detail. */
  myBookings: {
    all: ['bookings', 'mine'],
    list: (params = {}) => ['bookings', 'mine', params],
    detail: (idOrCode) => ['bookings', 'mine', 'detail', idOrCode],
  },
}
