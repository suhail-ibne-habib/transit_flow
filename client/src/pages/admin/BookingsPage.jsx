import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PlusIcon } from 'lucide-react'
import {
  AdminDataTable,
  TableCell,
  TableIdCell,
  TableMonoCell,
  TableRow,
  TableStackCell,
} from '@/components/admin/AdminDataTable'
import { AdminRail } from '@/components/admin/AdminRail'
import { AdminWorkspace } from '@/components/admin/AdminWorkspace'
import { EmptyState } from '@/components/admin/EmptyState'
import { ErrorState } from '@/components/admin/ErrorState'
import { PageHeader } from '@/components/admin/PageHeader'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { TicketCard } from '@/components/admin/TicketCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { corridorLabel, formatDateTime, formatFare } from '@/lib/format'
import {
  useBooking,
  useBookings,
  useCancelBooking,
} from '@/lib/queries/bookings'

const TABS = [
  { id: 'all', label: 'All', status: '' },
  { id: 'confirmed', label: 'Confirmed', status: 'confirmed' },
  { id: 'cancelled', label: 'Cancelled', status: 'cancelled' },
]

const BOOKING_COLUMNS = [
  { id: 'ticket', header: 'Ticket' },
  { id: 'passenger', header: 'Passenger' },
  { id: 'route', header: 'Route & time' },
  { id: 'seats', header: 'Seats' },
  { id: 'fare', header: 'Fare', headerClassName: 'text-right' },
  { id: 'status', header: 'Status' },
]

export function BookingsPage() {
  const location = useLocation()
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [debouncedQ, setDebouncedQ] = useState('')
  const [selectedId, setSelectedId] = useState(
    location.state?.selectedBookingId || null,
  )

  useEffect(() => {
    if (location.state?.selectedBookingId) {
      setSelectedId(location.state.selectedBookingId)
    }
  }, [location.state?.selectedBookingId])

  const status = TABS.find((t) => t.id === tab)?.status || ''
  const listParams = useMemo(
    () => ({
      ...(status ? { status } : {}),
      ...(debouncedQ ? { q: debouncedQ } : {}),
      limit: 50,
    }),
    [status, debouncedQ],
  )

  const listQuery = useBookings(listParams)
  const detailQuery = useBooking(selectedId, { enabled: Boolean(selectedId) })
  const cancelBooking = useCancelBooking()

  const bookings = listQuery.data?.bookings || []
  const currency = listQuery.data?.currency || 'BDT'
  const total = listQuery.data?.total ?? bookings.length

  const selectedFromList = bookings.find((b) => b._id === selectedId)
  const selected =
    detailQuery.data?.booking || selectedFromList || null
  const selectedCurrency = detailQuery.data?.currency || currency

  function onSearchChange(value) {
    setSearch(value)
    window.clearTimeout(onSearchChange._t)
    onSearchChange._t = window.setTimeout(() => {
      setDebouncedQ(value.trim())
    }, 300)
  }

  async function handleCancel() {
    if (!selected || selected.status === 'cancelled') return
    if (!window.confirm(`Cancel ticket ${selected.ticketCode}? Seats will reopen.`)) {
      return
    }
    try {
      await cancelBooking.mutateAsync({ id: selected._id })
    } catch (err) {
      window.alert(err.message || 'Could not cancel booking')
    }
  }

  return (
    <AdminWorkspace
      rail={
        selected ? (
          <AdminRail
            title="Ticket inspector"
            badge={`${(selected.seatNumbers || []).length} seat${
              (selected.seatNumbers || []).length === 1 ? '' : 's'
            }`}
            onClose={() => setSelectedId(null)}
            footer={
              selected.status === 'confirmed' ? (
                <Button
                  type="button"
                  variant="destructive"
                  className="w-full"
                  disabled={cancelBooking.isPending}
                  onClick={handleCancel}
                >
                  {cancelBooking.isPending ? 'Cancelling…' : 'Cancel booking'}
                </Button>
              ) : (
                <p className="text-center text-sm text-on-primary-container/70">
                  This ticket is already cancelled.
                </p>
              )
            }
          >
            {detailQuery.isPending && !selectedFromList ? (
              <Skeleton className="h-64 w-full rounded-2xl bg-white/20" />
            ) : detailQuery.isError && !selectedFromList ? (
              <ErrorState message={detailQuery.error.message} />
            ) : (
              <TicketCard booking={selected} currency={selectedCurrency} />
            )}
          </AdminRail>
        ) : null
      }
    >
      <PageHeader
        title="Booking overview"
        description="Search tickets and inspect passenger details."
        action={
          <Button asChild variant="cta">
            <Link to="/admin/bookings/issue">
              <PlusIcon /> Issue ticket
            </Link>
          </Button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 rounded-xl bg-muted p-1">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                tab === item.id
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.label}
              {item.id === 'all' ? (
                <span className="ml-1 opacity-70 tabular-nums">({total})</span>
              ) : null}
            </button>
          ))}
        </div>
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search passenger or ticket code"
          className="max-w-sm bg-card"
        />
      </div>

      {listQuery.isPending && !listQuery.data ? (
        <Skeleton className="h-72 w-full rounded-2xl" />
      ) : listQuery.isError ? (
        <ErrorState
          message={listQuery.error.message}
          onRetry={() => listQuery.refetch()}
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings found"
          description="Issue a counter ticket or adjust your filters."
          action={
            <Button asChild variant="cta" size="sm">
              <Link to="/admin/bookings/issue">Issue ticket</Link>
            </Button>
          }
        />
      ) : (
        <AdminDataTable
          columns={BOOKING_COLUMNS}
          footer={`${total} booking${total === 1 ? '' : 's'}`}
        >
          {bookings.map((booking) => (
            <TableRow
              key={booking._id}
              className="cursor-pointer"
              data-state={selectedId === booking._id ? 'selected' : undefined}
              onClick={() => setSelectedId(booking._id)}
            >
              <TableIdCell>{booking.ticketCode}</TableIdCell>
              <TableStackCell
                title={booking.passengerName}
                subtitle={booking.passengerPhone}
              />
              <TableStackCell
                title={corridorLabel(booking.trip?.route)}
                subtitle={formatDateTime(booking.trip?.departureAt)}
              />
              <TableMonoCell>
                {(booking.seatNumbers || []).join(', ')}
              </TableMonoCell>
              <TableMonoCell align="right">
                {formatFare(booking.totalFare, currency)}
              </TableMonoCell>
              <TableCell>
                <StatusBadge status={booking.status} />
              </TableCell>
            </TableRow>
          ))}
        </AdminDataTable>
      )}
    </AdminWorkspace>
  )
}
