import { Link } from 'react-router-dom'
import { QrCodeIcon } from 'lucide-react'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { Button } from '@/components/ui/button'
import { corridorLabel, formatDateTime, formatFare } from '@/lib/format'
import { cn } from '@/lib/utils'

/**
 * My Trips list card — corridor, departure, seats, fare, ticket code, status.
 */
export function TripBookingCard({
  booking,
  currency = 'BDT',
  selected = false,
  onSelectPass,
  compact = false,
}) {
  if (!booking) return null

  const route = booking.trip?.route
  const seats = (booking.seatNumbers || []).join(', ') || '—'
  const ticketHref = `/tickets/${encodeURIComponent(booking.ticketCode || booking._id)}`
  const isConfirmed = booking.status === 'confirmed'

  if (compact) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-semibold text-foreground">
            {corridorLabel(route)}
          </span>
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {formatDateTime(booking.trip?.departureAt)} · Seats {seats} ·{' '}
            {booking.ticketCode}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={booking.status} />
          <span className="font-mono text-sm tabular-nums text-foreground">
            {formatFare(booking.totalFare, currency)}
          </span>
          <Link
            to={ticketHref}
            className="text-sm font-semibold text-primary hover:underline"
          >
            View ticket
          </Link>
        </div>
      </div>
    )
  }

  return (
    <article
      className={cn(
        'flex flex-col gap-4 rounded-xl bg-card p-5 shadow-[var(--shadow-elevated)] sm:p-6',
        selected && 'ring-2 ring-secondary-container',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={booking.status} />
          <span className="font-mono text-xs text-muted-foreground tabular-nums">
            {booking.ticketCode}
          </span>
        </div>
        <span className="font-mono text-xs text-foreground tabular-nums">
          {formatDateTime(booking.trip?.departureAt)}
        </span>
      </div>

      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-xl font-bold tracking-tight text-foreground">
            {corridorLabel(route)}
          </h2>
          <p className="text-sm text-muted-foreground">
            Seats{' '}
            <span className="font-mono text-foreground tabular-nums">{seats}</span>
          </p>
        </div>
        <span className="font-display text-lg font-bold tabular-nums text-primary">
          {formatFare(booking.totalFare, currency)}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-3">
        {isConfirmed && onSelectPass ? (
          <Button
            type="button"
            size="sm"
            variant={selected ? 'default' : 'secondary'}
            className={
              selected
                ? 'bg-secondary-container text-on-secondary-container hover:bg-secondary-container/90'
                : undefined
            }
            onClick={() => onSelectPass(booking)}
          >
            <QrCodeIcon className="size-4" aria-hidden />
            Show boarding pass
          </Button>
        ) : (
          <span />
        )}
        <Link
          to={ticketHref}
          className="text-sm font-semibold text-primary hover:underline"
        >
          Open ticket
        </Link>
      </div>
    </article>
  )
}
