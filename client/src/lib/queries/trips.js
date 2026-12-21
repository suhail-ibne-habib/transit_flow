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

/**
 * Customer trip search.
 * Params: { fromCity, toCity, date } — date is YYYY-MM-DD.
 * Disabled until all three are set (unless options.enabled overrides).
 */
export function useSearchTrips(params = {}, options = {}) {
  const { fromCity, toCity, date } = params
  const ready = Boolean(fromCity && toCity && date)

  return useQuery({
    queryKey: queryKeys.tripSearch({ fromCity, toCity, date }),
    queryFn: () =>
      api(
        `/api/trips/search${toQueryString({ fromCity, toCity, date })}`,
      ),
    enabled: ready && options.enabled !== false,
  })
}

export function useTrips(params = {}) {
  return useQuery({
    queryKey: queryKeys.trips.all(params),
    queryFn: () => api(`/api/admin/trips${toQueryString(params)}`),
  })
}

export function useCreateTrip() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body) => api('/api/admin/trips', { method: 'POST', body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'trips'] })
      qc.invalidateQueries({ queryKey: queryKeys.dashboard })
    },
  })
}

export function useUpdateTrip() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }) =>
      api(`/api/admin/trips/${id}`, { method: 'PATCH', body }),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['admin', 'trips'] })
      qc.invalidateQueries({ queryKey: queryKeys.dashboard })
      if (vars?.id) {
        qc.invalidateQueries({ queryKey: queryKeys.tripSeats(vars.id) })
      }
    },
  })
}

export function useTripSeats(tripId, options = {}) {
  return useQuery({
    queryKey: queryKeys.tripSeats(tripId),
    queryFn: () => api(`/api/trips/${tripId}/seats`),
    enabled: Boolean(tripId) && options.enabled !== false,
  })
}
