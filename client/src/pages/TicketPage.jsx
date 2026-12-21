import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeftIcon, PrinterIcon } from 'lucide-react'
import { EmptyState } from '@/components/admin/EmptyState'
import { ErrorState } from '@/components/admin/ErrorState'
import { StatusBadge } from '@/components/admin/StatusBadge'
import { TicketCard } from '@/components/admin/TicketCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { corridorLabel, formatDateTime, formatFare } from '@/lib/format'
import { useCancelMyBooking, useMyBooking } from '@/lib/queries/bookings'

/**
 * Protected ticket detail / print (`/tickets/:idOrCode`).
 */
export function TicketPage() {
  const { idOrCode } = useParams()
  const navigate = useNavigate()
  const ticketQuery = useMyBooking(idOrCode)
  const cancelBooking = useCancelMyBooking()

  const booking = ticketQuery.data?.booking
  const currency = ticketQuery.data?.currency || 'BDT'
  const canCancel = booking?.status === 'confirmed'

  async function handleCancel() {
    if (!booking?._id) return
    if (
      !window.confirm(
        `Cancel ticket ${booking.ticketCode}? Those seats will become available again.`,
      )
    ) {
      return
    }
    try {
      await cancelBooking.mutateAsync({ id: booking._id })
    } catch (err) {
      window.alert(err.message || 'Could not cancel booking')
    }
  }

  function handlePrint() {
    window.print()
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="print:hidden flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" aria-label="Back">
            <Link to="/my-trips">
              <ArrowLeftIcon className="size-4" aria-hidden />
            </Link>
          </Button>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              Ticket
            </h1>
            <p className="text-sm text-muted-foreground">
              Print or save as PDF from your browser print dialog.
            </p>
          </div>
        </div>

        {booking ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" onClick={handlePrint}>
              <PrinterIcon className="size-4" aria-hidden />
              Print / PDF
            </Button>
            {canCancel ? (
              <Button
                type="button"
                variant="destructive"
                disabled={cancelBooking.isPending}
                onClick={handleCancel}
              >
                {cancelBooking.isPending ? 'Cancelling…' : 'Cancel booking'}
              </Button>
            ) : null}
          </div>
        ) : null}
      </div>

      {ticketQuery.isPending && !booking ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-72 w-full rounded-xl" />
        </div>
      ) : null}

      {ticketQuery.isError ? (
        <ErrorState
          message={ticketQuery.error?.message || 'Could not load this ticket'}
          onRetry={() => ticketQuery.refetch()}
        />
      ) : null}

      {!ticketQuery.isPending && !ticketQuery.isError && !booking ? (
        <EmptyState
          title="Ticket not found"
          description="Check the code or open the ticket from My Trips."
          action={
            <Button asChild>
              <Link to="/my-trips">Back to My Trips</Link>
            </Button>
          }
        />
      ) : null}

      {booking ? (
        <div
          data-print-ticket
          className="flex flex-col gap-4 rounded-xl bg-card p-5 shadow-[var(--shadow-elevated)] sm:p-6 print:shadow-none print:rounded-none"
        >
          <div className="print:hidden flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-4">
            <div className="flex flex-col gap-1">
              <span className="font-display text-lg font-bold tracking-tight">
                {corridorLabel(booking.trip?.route)}
              </span>
              <span className="font-mono text-sm text-muted-foreground tabular-nums">
                {formatDateTime(booking.trip?.departureAt)} ·{' '}
                {formatFare(booking.totalFare, currency)}
              </span>
            </div>
            <StatusBadge status={booking.status} />
          </div>

          <TicketCard booking={booking} currency={currency} />

          {booking.status === 'cancelled' ? (
            <p className="print:hidden text-sm text-muted-foreground">
              This booking is cancelled. Seats are free for others to book.
            </p>
          ) : (
            <p className="print:hidden text-sm text-muted-foreground">
              Keep this ticket code handy for boarding. You can return to{' '}
              <button
                type="button"
                className="font-semibold text-primary hover:underline"
                onClick={() => navigate('/my-trips')}
              >
                My Trips
              </button>{' '}
              anytime.
            </p>
          )}
        </div>
      ) : null}
    </main>
  )
}
