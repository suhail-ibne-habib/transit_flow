import { corridorLabel, formatDateTime, formatFare } from '@/lib/format'
import { cn } from '@/lib/utils'

export function TicketCard({ booking, currency = 'BDT', className }) {
  if (!booking) return null

  const route = booking.trip?.route
  const seats = (booking.seatNumbers || []).join(', ')

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl bg-card text-card-foreground shadow-[var(--shadow-elevated)]',
        className,
      )}
    >
      <div className="border-b border-dashed border-border px-5 pb-4 pt-5">
        <p className="font-display text-xl font-bold tracking-tight">
          {corridorLabel(route)}
        </p>
        <p className="mt-1 font-mono text-sm text-muted-foreground tabular-nums">
          {formatDateTime(booking.trip?.departureAt)}
        </p>
      </div>

      <div className="space-y-3 px-5 py-4 text-sm">
        <Row label="Passenger" value={booking.passengerName} />
        <Row label="Phone" value={booking.passengerPhone} mono />
        <Row label="Ticket" value={booking.ticketCode} mono />
        <Row label="Seats" value={seats || '—'} mono />
        <Row label="Fare" value={formatFare(booking.totalFare, currency)} mono />
        <Row
          label="Issued by"
          value={booking.bookedBy === 'admin' ? 'Counter' : 'Customer'}
        />
      </div>

      <div className="flex justify-center border-t border-dashed border-border px-5 py-4">
        <div
          className="h-10 w-full max-w-[200px] bg-[repeating-linear-gradient(90deg,#1a1b23_0_2px,transparent_2px_4px)] opacity-80"
          aria-hidden
        />
      </div>
    </div>
  )
}

function Row({ label, value, mono }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={cn(
          'max-w-[60%] text-right font-medium text-foreground',
          mono && 'font-mono tabular-nums',
        )}
      >
        {value || '—'}
      </span>
    </div>
  )
}
