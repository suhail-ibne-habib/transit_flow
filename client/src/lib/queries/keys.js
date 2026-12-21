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
  tripSeats: (tripId) => ['trips', tripId, 'seats'],
}
