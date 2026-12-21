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
      const tripId = data?.booking?.trip?._id || data?.booking?.trip
      if (tripId) {
        qc.invalidateQueries({ queryKey: queryKeys.tripSeats(tripId) })
      }
    },
  })
}
