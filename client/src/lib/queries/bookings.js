import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { queryKeys } from '@/lib/queries/keys'

function toQueryString(params = {}) {
  const sp = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    sp.set(key, String(value))
  })
  const qs = sp.toString()
  return qs ? `?${qs}` : ''
}

function tripIdFromBooking(booking) {
  return booking?.trip?._id || booking?.trip || null
}

function invalidateCustomerBookingCaches(qc, { tripId, idOrCode } = {}) {
  qc.invalidateQueries({ queryKey: queryKeys.myBookings.all })
  if (idOrCode) {
    qc.invalidateQueries({
      queryKey: queryKeys.myBookings.detail(idOrCode),
    })
  }
  if (tripId) {
    qc.invalidateQueries({ queryKey: queryKeys.tripSeats(tripId) })
    // Availability on search results can change after book/cancel.
    qc.invalidateQueries({ queryKey: ['trips', 'search'] })
  }
}

/** Customer: list own bookings (optional status: confirmed | cancelled). */
export function useMyBookings(params = {}, options = {}) {
  return useQuery({
    queryKey: queryKeys.myBookings.list(params),
    queryFn: () => api(`/api/bookings${toQueryString(params)}`),
    enabled: options.enabled !== false,
  })
}

/** Customer: get own booking by Mongo id or ticket code. */
export function useMyBooking(idOrCode, options = {}) {
  return useQuery({
    queryKey: queryKeys.myBookings.detail(idOrCode),
    queryFn: () => api(`/api/bookings/${encodeURIComponent(idOrCode)}`),
    enabled: Boolean(idOrCode) && options.enabled !== false,
  })
}

/**
 * Customer confirm-on-book.
 * Body: { tripId, seatNumbers, passengerName, passengerPhone }
 */
export function useCreateBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body) => api('/api/bookings', { method: 'POST', body }),
    onSuccess: (data, vars) => {
      const booking = data?.booking
      const tripId = vars?.tripId || tripIdFromBooking(booking)
      invalidateCustomerBookingCaches(qc, {
        tripId,
        idOrCode: booking?._id || booking?.ticketCode,
      })
    },
  })
}

/** Customer: cancel own confirmed booking. */
export function useCancelMyBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }) =>
      api(`/api/bookings/${id}/cancel`, { method: 'POST', body: {} }),
    onSuccess: (data) => {
      const booking = data?.booking
      invalidateCustomerBookingCaches(qc, {
        tripId: tripIdFromBooking(booking),
        idOrCode: booking?._id || booking?.ticketCode,
      })
    },
  })
}

export function useBookings(params = {}) {
  return useQuery({
    queryKey: queryKeys.bookings.list(params),
    queryFn: () => api(`/api/admin/bookings${toQueryString(params)}`),
  })
}

export function useBooking(idOrCode, options = {}) {
  return useQuery({
    queryKey: queryKeys.bookings.detail(idOrCode),
    queryFn: () => api(`/api/admin/bookings/${encodeURIComponent(idOrCode)}`),
    enabled: Boolean(idOrCode) && options.enabled !== false,
  })
}

export function useIssueTicket() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body) => api('/api/admin/bookings', { method: 'POST', body }),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['admin', 'bookings'] })
      qc.invalidateQueries({ queryKey: queryKeys.dashboard })
      if (vars?.tripId) {
        qc.invalidateQueries({ queryKey: queryKeys.tripSeats(vars.tripId) })
      }
    },
  })
}

export function useCancelBooking() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id }) =>
      api(`/api/admin/bookings/${id}/cancel`, { method: 'POST', body: {} }),
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['admin', 'bookings'] })
      qc.invalidateQueries({ queryKey: queryKeys.dashboard })
      const tripId = tripIdFromBooking(data?.booking)
      if (tripId) {
        qc.invalidateQueries({ queryKey: queryKeys.tripSeats(tripId) })
      }
    },
  })
}
