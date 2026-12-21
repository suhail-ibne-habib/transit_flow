import { Link } from 'react-router-dom'
import { PlusIcon } from 'lucide-react'
import {
  AdminDataTable,
  TableCell,
  TableIdCell,
  TableMonoCell,
  TableRow,
  TableStackCell,
} from '@/components/admin/AdminDataTable'
import { EmptyState } from '@/components/admin/EmptyState'
import { ErrorState } from '@/components/admin/ErrorState'
import { PageHeader } from '@/components/admin/PageHeader'
import { AdminWorkspace } from '@/components/admin/AdminWorkspace'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { corridorLabel, formatDateTime, formatFare } from '@/lib/format'
import { useDashboard } from '@/lib/queries/dashboard'

const BOOKING_COLUMNS = [
  { id: 'ticket', header: 'Ticket' },
  { id: 'passenger', header: 'Passenger' },
  { id: 'route', header: 'Route & time' },
  { id: 'seats', header: 'Seats' },
  { id: 'fare', header: 'Fare', headerClassName: 'text-right' },
  { id: 'status', header: 'Status' },
]

export function DashboardPage() {
  const { data, isPending, isError, error, refetch, isFetching } = useDashboard()
  const counts = data?.counts
  const recent = data?.recentBookings || []
  const currency = data?.currency || 'BDT'

  return (
    <AdminWorkspace>
      <PageHeader
        title="Operations dashboard"
        description="Live counts across cities, corridors, trips, and tickets."
        action={
          <Button asChild variant="cta">
            <Link to="/admin/bookings/issue">
              <PlusIcon /> Issue ticket
            </Link>
          </Button>
        }
      />

      {isPending && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState message={error.message} onRetry={() => refetch()} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Cities" value={counts?.cities ?? 0} />
            <StatCard label="Routes" value={counts?.routes ?? 0} />
            <StatCard label="Trips" value={counts?.trips ?? 0} />
            <StatCard
              label="Confirmed tickets"
              value={counts?.bookings?.confirmed ?? 0}
              hint={`${counts?.bookings?.total ?? 0} total · ${counts?.bookings?.cancelled ?? 0} cancelled`}
            />
          </div>

          <section className="mt-8">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold">Recent bookings</h2>
              <Button asChild variant="outline" size="sm">
                <Link to="/admin/bookings">View all</Link>
              </Button>
            </div>

            {recent.length === 0 ? (
              <EmptyState
                title="No bookings yet"
                description="Issue a counter ticket or wait for customer bookings."
                action={
                  <Button asChild variant="cta" size="sm">
                    <Link to="/admin/bookings/issue">Issue ticket</Link>
                  </Button>
                }
              />
            ) : (
              <AdminDataTable
                columns={BOOKING_COLUMNS}
                footer={isFetching ? 'Refreshing…' : null}
              >
                {recent.map((booking) => (
                  <TableRow key={booking._id}>
                    <TableIdCell>{booking.ticketCode}</TableIdCell>
                    <TableCell className="font-medium">
                      {booking.passengerName}
                    </TableCell>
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
          </section>
        </>
      )}
    </AdminWorkspace>
  )
}

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-2xl border border-border/50 bg-card p-5 shadow-[var(--shadow-elevated)]">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl font-extrabold tabular-nums text-foreground">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}
