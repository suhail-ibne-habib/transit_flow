import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { queryKeys } from '@/lib/queries/keys'

/** Public: active cities for customer origin/destination search. */
export function useActiveCities(options = {}) {
  return useQuery({
    queryKey: queryKeys.activeCities,
    queryFn: () => api('/api/cities'),
    enabled: options.enabled !== false,
  })
}

export function useCities() {
  return useQuery({
    queryKey: queryKeys.cities.all,
    queryFn: () => api('/api/admin/cities'),
  })
}

export function useCreateCity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (body) => api('/api/admin/cities', { method: 'POST', body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.cities.all })
      qc.invalidateQueries({ queryKey: queryKeys.activeCities })
      qc.invalidateQueries({ queryKey: queryKeys.dashboard })
    },
  })
}

export function useUpdateCity() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...body }) =>
      api(`/api/admin/cities/${id}`, { method: 'PATCH', body }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.cities.all })
      qc.invalidateQueries({ queryKey: queryKeys.activeCities })
      qc.invalidateQueries({ queryKey: queryKeys.dashboard })
      qc.invalidateQueries({ queryKey: queryKeys.routes.all })
    },
  })
}
