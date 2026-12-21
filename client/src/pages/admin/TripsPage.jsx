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
import {
  corridorLabel,
  formatDateTime,
  toDatetimeLocalValue,
} from '@/lib/format'
import { useRoutes } from '@/lib/queries/routes'
import { useCreateTrip, useTrips, useUpdateTrip } from '@/lib/queries/trips'

const TRIP_COLUMNS = [
  { id: 'corridor', header: 'Corridor' },
  { id: 'departure', header: 'Departure' },
  { id: 'layout', header: 'Layout' },
  { id: 'status', header: 'Status' },
  { id: 'active', header: 'Active' },
]

const EMPTY_FORM = {
  route: '',
  departureAt: '',
  status: 'scheduled',
  isActive: true,
}

export function TripsPage() {
  const [statusFilter, setStatusFilter] = useState('')
  const [activeFilter, setActiveFilter] = useState('')
  const tripParams = useMemo(
    () => ({
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(activeFilter ? { isActive: activeFilter } : {}),
    }),
    [statusFilter, activeFilter],
  )

  const tripsQuery = useTrips(tripParams)
  const routesQuery = useRoutes()
  const createTrip = useCreateTrip()
  const updateTrip = useUpdateTrip()

  const [selectedId, setSelectedId] = useState(null)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')

  const trips = tripsQuery.data?.trips || []
  const routes = routesQuery.data?.routes || []
  const railOpen = creating || Boolean(selectedId)

  function openCreate() {
    setCreating(true)
    setSelectedId(null)
    setForm({
      ...EMPTY_FORM,
      departureAt: toDatetimeLocalValue(new Date(Date.now() + 3600_000)),
    })
    setFormError('')
  }

  function openEdit(trip) {
    setCreating(false)
    setSelectedId(trip._id)
    setForm({
      route: trip.route?._id || trip.route || '',
      departureAt: toDatetimeLocalValue(trip.departureAt),
      status: trip.status || 'scheduled',
      isActive: trip.isActive !== false,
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
      route: form.route,
      departureAt: new Date(form.departureAt).toISOString(),
      status: form.status,
      isActive: form.isActive,
      layout: 'standard',
    }
    try {
      if (creating) {
        await createTrip.mutateAsync(payload)
      } else {
        await updateTrip.mutateAsync({ id: selectedId, ...payload })
      }
      closeRail()
    } catch (err) {
      setFormError(err.message || 'Could not save trip')
    }
  }

  const saving = createTrip.isPending || updateTrip.isPending
  const loading = tripsQuery.isPending && !tripsQuery.data

  return (
    <AdminWorkspace
      rail={
        railOpen ? (
          <AdminRail
            title={creating ? 'New trip' : 'Trip editor'}
            badge={creating ? 'Create' : 'Edit'}
            onClose={closeRail}
            footer={
              <Button
                type="submit"
                form="trip-form"
                variant="cta"
                className="w-full"
                disabled={saving}
              >
                {saving
                  ? 'Saving…'
                  : creating
                    ? 'Create trip'
                    : 'Save trip changes'}
              </Button>
            }
          >
            <form id="trip-form" className="space-y-4" onSubmit={handleSave}>
              <Field label="Route">
                <Select
                  value={form.route || undefined}
                  onValueChange={(value) =>
                    setForm((f) => ({ ...f, route: value }))
                  }
                >
                  <SelectTrigger className="w-full border-white/20 bg-white/10 text-on-primary-container">
                    <SelectValue placeholder="Select route" />
                  </SelectTrigger>
                  <SelectContent>
                    {routes.map((route) => (
                      <SelectItem key={route._id} value={route._id}>
                        {corridorLabel(route)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Departure" htmlFor="trip-departure">
                <Input
                  id="trip-departure"
                  type="datetime-local"
                  required
                  value={form.departureAt}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, departureAt: e.target.value }))
                  }
                  className="border-white/20 bg-white/10 font-mono text-on-primary-container"
                />
              </Field>
              <Field label="Status">
                <Select
                  value={form.status}
                  onValueChange={(value) =>
                    setForm((f) => ({ ...f, status: value }))
                  }
                >
                  <SelectTrigger className="w-full border-white/20 bg-white/10 text-on-primary-container">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="scheduled">Scheduled</SelectItem>
                    <SelectItem value="departed">Departed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <p className="text-xs text-on-primary-container/70">
                Layout: standard (10×4, 40 seats)
              </p>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, isActive: e.target.checked }))
                  }
                  className="size-4 rounded border-white/30"
                />
                Active (bookable)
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
        title="Trips"
        description="Schedule departures on active corridors."
        action={
          <Button type="button" variant="cta" onClick={openCreate}>
            Add trip
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-3">
        <Select
          value={statusFilter || 'all'}
          onValueChange={(value) =>
            setStatusFilter(value === 'all' ? '' : value)
          }
        >
          <SelectTrigger className="w-[160px] bg-card">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="departed">Departed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select
          value={activeFilter || 'all'}
          onValueChange={(value) =>
            setActiveFilter(value === 'all' ? '' : value)
          }
        >
          <SelectTrigger className="w-[160px] bg-card">
            <SelectValue placeholder="Active" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All activity</SelectItem>
            <SelectItem value="true">Active only</SelectItem>
            <SelectItem value="false">Inactive only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : tripsQuery.isError ? (
        <ErrorState
          message={tripsQuery.error.message}
          onRetry={() => tripsQuery.refetch()}
        />
      ) : trips.length === 0 ? (
        <EmptyState
          title="No trips found"
          description="Create a trip with a route and departure time."
          action={
            <Button type="button" variant="cta" size="sm" onClick={openCreate}>
              Add trip
            </Button>
          }
        />
      ) : (
        <AdminDataTable columns={TRIP_COLUMNS}>
          {trips.map((trip) => (
            <TableRow
              key={trip._id}
              className="cursor-pointer"
              data-state={selectedId === trip._id ? 'selected' : undefined}
              onClick={() => openEdit(trip)}
            >
              <TableIdCell className="font-sans font-semibold">
                {corridorLabel(trip.route)}
              </TableIdCell>
              <TableMonoCell>{formatDateTime(trip.departureAt)}</TableMonoCell>
              <TableMonoCell className="text-muted-foreground">
                {trip.layout || 'standard'}
              </TableMonoCell>
              <TableCell>
                <StatusBadge status={trip.status} />
              </TableCell>
              <TableCell>
                <StatusBadge status={trip.isActive ? 'active' : 'inactive'} />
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
