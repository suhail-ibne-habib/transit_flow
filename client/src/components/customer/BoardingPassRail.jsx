import { Link } from 'react-router-dom'
import { TicketCard } from '@/components/admin/TicketCard'
import { Button } from '@/components/ui/button'
import { corridorLabel, formatDateTime } from '@/lib/format'

/**
 * Cobalt rail with active boarding-pass preview (from user_profile.html).
 * Skips loyalty / rewards — not API-backed in v1.
 */
export function BoardingPassRail({ booking, currency = 'BDT' }) {
  if (!booking) {
    return (
      <aside className="overflow-hidden rounded-xl bg-primary-container text-on-primary-container shadow-[var(--shadow-elevated)]">
        <div className="flex flex-col gap-3 p-5 sm:p-6">
          <p className="font-semibold">Active boarding pass</p>
          <p className="text-sm text-on-primary-container/85">
            Select a confirmed trip to preview your pass here, or open a ticket
            for the printable version.
          </p>
          <Button
            asChild
            className="bg-secondary-container text-on-secondary-container hover:bg-secondary-container/90"
          >
            <Link to="/book">Book a trip</Link>
          </Button>
        </div>
      </aside>
    )
  }

  const ticketHref = `/tickets/${encodeURIComponent(booking.ticketCode || booking._id)}`

  return (
    <aside className="flex flex-col overflow-hidden rounded-xl shadow-[var(--shadow-elevated)]">
      <div className="flex flex-col gap-4 bg-primary-container p-5 text-on-primary-container sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold">Active boarding pass</span>
          <span className="rounded bg-secondary-container px-2 py-0.5 font-mono text-xs text-on-secondary-container tabular-nums">
            {booking.ticketCode}
          </span>
        </div>

        <TicketCard booking={booking} currency={currency} />

        <p className="text-sm text-on-primary-container/85">
          Present this code at the coach door. Printable ticket available on the
          detail page.
        </p>
        <p className="sr-only">
          {corridorLabel(booking.trip?.route)} ·{' '}
          {formatDateTime(booking.trip?.departureAt)}
        </p>
      </div>

      <div className="flex flex-col gap-2 bg-card p-5 sm:p-6">
        <Button
          asChild
          className="w-full bg-secondary-container text-on-secondary-container shadow-[var(--shadow-cta)] hover:bg-secondary-container/90"
        >
          <Link to={ticketHref}>View & print ticket</Link>
        </Button>
        <Button asChild variant="outline" className="w-full">
          <Link to="/book">Book another trip</Link>
        </Button>
      </div>
    </aside>
  )
}
