import { useMemo, useState } from 'react'
import {
  AdminDataTable,
  TableCell,
  TableIdCell,
  TableMonoCell,
  TableRow,
} from '@/components/admin/AdminDataTable'
import { AdminRail } from '@/components/admin/AdminRail'
import { AdminWorkspace } from '@/components/admin/AdminWorkspace'
import { EmptyState } from '@/components/admin/EmptyState'
import { ErrorState } from '@/components/admin/ErrorState'
import { PageHeader } from '@/components/admin/PageHeader'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { corridorLabel, formatFare } from '@/lib/format'
import { useCities } from '@/lib/queries/cities'
import { useCreateRoute, useRoutes, useUpdateRoute } from '@/lib/queries/routes'

const ROUTE_COLUMNS = [
  { id: 'corridor', header: 'Corridor' },
  { id: 'fare', header: 'Fare', headerClassName: 'text-right' },
  { id: 'duration', header: 'Duration' },
  { id: 'status', header: 'Status' },
]

const EMPTY_FORM = {
  fromCity: '',
  toCity: '',
  fare: '',
  estimatedDurationMinutes: '',
  isActive: true,
}

export function RoutesPage() {
  const routesQuery = useRoutes()
  const citiesQuery = useCities()
  const createRoute = useCreateRoute()
  const updateRoute = useUpdateRoute()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedId, setSelectedId] = useState(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')

  const routes = routesQuery.data?.routes || []
  const currency = routesQuery.data?.currency || 'BDT'
  const cities = citiesQuery.data?.cities || []

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return routes.filter((route) => {
      if (statusFilter === 'active' && !route.isActive) return false
      if (statusFilter === 'inactive' && route.isActive) return false
      if (!q) return true
      const corridor = corridorLabel(route).toLowerCase()
      return corridor.includes(q) || String(route.fare).includes(q)
    })
  }, [routes, search, statusFilter])

  const activeCount = routes.filter((r) => r.isActive).length
  const railOpen = creating || Boolean(selectedId)

  function openCreate() {
    setCreating(true)
    setSelectedId(null)
    setForm(EMPTY_FORM)
    setFormError('')
  }

  function openEdit(route) {
    setCreating(false)
    setSelectedId(route._id)
    setForm({
      fromCity: route.fromCity?._id || route.fromCity || '',
      toCity: route.toCity?._id || route.toCity || '',
      fare: String(route.fare ?? ''),
      estimatedDurationMinutes:
        route.estimatedDurationMinutes != null
          ? String(route.estimatedDurationMinutes)
          : '',
      isActive: route.isActive !== false,
    })
    setFormError('')
  }

  function closeRail() {
    setCreating(false)
    setSelectedId(null)
    setFormError('')
  }

  async function handleSave(event) {
    event.preventDefault()
    setFormError('')
    const payload = {
      fromCity: form.fromCity,
      toCity: form.toCity,
      fare: Number(form.fare),
      estimatedDurationMinutes:
        form.estimatedDurationMinutes === ''
          ? null
          : Number(form.estimatedDurationMinutes),
      isActive: form.isActive,
    }
    try {
      if (creating) {
        await createRoute.mutateAsync(payload)
      } else {
        await updateRoute.mutateAsync({ id: selectedId, ...payload })
      }
      closeRail()
    } catch (err) {
      setFormError(err.message || 'Could not save route')
    }
  }

  const saving = createRoute.isPending || updateRoute.isPending
  const loading = (routesQuery.isPending && !routesQuery.data) || citiesQuery.isPending

  return (
    <AdminWorkspace
      rail={
        railOpen ? (
          <AdminRail
            title={creating ? 'New route' : 'Route editor'}
            badge={creating ? 'Create' : 'Edit'}
            onClose={closeRail}
            footer={
              <Button
                type="submit"
                form="route-form"
                variant="cta"
                className="w-full"
                disabled={saving}
              >
                {saving
                  ? 'Saving…'
                  : creating
                    ? 'Create route'
                    : 'Save route changes'}
              </Button>
            }
          >
            <form id="route-form" className="space-y-4" onSubmit={handleSave}>
              <Field label="Origin city">
                <Select
                  value={form.fromCity || undefined}
                  onValueChange={(value) =>
                    setForm((f) => ({ ...f, fromCity: value }))
                  }
                >
                  <SelectTrigger className="w-full border-white/20 bg-white/10 text-on-primary-container">
                    <SelectValue placeholder="Select origin" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((city) => (
                      <SelectItem key={city._id} value={city._id}>
                        {city.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Destination city">
                <Select
                  value={form.toCity || undefined}
                  onValueChange={(value) =>
                    setForm((f) => ({ ...f, toCity: value }))
                  }
                >
                  <SelectTrigger className="w-full border-white/20 bg-white/10 text-on-primary-container">
                    <SelectValue placeholder="Select destination" />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map((city) => (
                      <SelectItem key={city._id} value={city._id}>
                        {city.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label={`Fare (${currency})`} htmlFor="route-fare">
                <Input
                  id="route-fare"
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={form.fare}
                  onChange={(e) => setForm((f) => ({ ...f, fare: e.target.value }))}
                  className="border-white/20 bg-white/10 font-mono text-on-primary-container"
                />
              </Field>
              <Field label="Duration (minutes, optional)" htmlFor="route-duration">
                <Input
                  id="route-duration"
                  type="number"
                  min="0"
                  value={form.estimatedDurationMinutes}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      estimatedDurationMinutes: e.target.value,
                    }))
                  }
                  className="border-white/20 bg-white/10 font-mono text-on-primary-container"
                />
              </Field>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isActive: e.target.checked }))
                  }
                  className="size-4 rounded border-white/30"
                />
                Active corridor
              </label>
              {formError ? (
                <p className="text-sm text-amber-tint" role="alert">
                  {formError}
                </p>
              ) : null}
            </form>
          </AdminRail>
        ) : null
      }
    >
      <PageHeader
        title="Routes"
        description="Add corridors and set per-seat fares in BDT."
        action={
          <Button type="button" variant="cta" onClick={openCreate}>
            Add new route
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="rounded-xl bg-card px-4 py-2 text-sm shadow-[var(--shadow-elevated)]">
          Active routes:{' '}
          <span className="font-semibold tabular-nums">{activeCount}</span>
        </div>
        <div className="flex gap-1 rounded-xl bg-muted p-1">
          {[
            { id: 'all', label: 'All' },
            { id: 'active', label: 'Active' },
            { id: 'inactive', label: 'Inactive' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                statusFilter === tab.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search corridor or fare"
          className="max-w-xs bg-card"
        />
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : routesQuery.isError ? (
        <ErrorState
          message={routesQuery.error.message}
          onRetry={() => routesQuery.refetch()}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No routes found"
          description="Create a corridor between two cities to publish trips."
          action={
            <Button type="button" variant="cta" size="sm" onClick={openCreate}>
              Add new route
            </Button>
          }
        />
      ) : (
        <AdminDataTable columns={ROUTE_COLUMNS}>
          {filtered.map((route) => (
            <TableRow
              key={route._id}
              className="cursor-pointer"
              data-state={selectedId === route._id ? 'selected' : undefined}
              onClick={() => openEdit(route)}
            >
              <TableIdCell className="font-sans font-semibold">
                {corridorLabel(route)}
              </TableIdCell>
              <TableMonoCell align="right">
                {formatFare(route.fare, currency)}
              </TableMonoCell>
              <TableMonoCell>
                {route.estimatedDurationMinutes != null
                  ? `${route.estimatedDurationMinutes} min`
                  : '—'}
              </TableMonoCell>
              <TableCell>
                <StatusBadge status={route.isActive ? 'active' : 'inactive'} />
              </TableCell>
            </TableRow>
          ))}
        </AdminDataTable>
      )}
    </AdminWorkspace>
  )
}

function Field({ label, htmlFor, children }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-on-primary-container/80">
        {label}
      </Label>
      {children}
    </div>
  )
}
