import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeftIcon } from 'lucide-react'
import { EmptyState } from '@/components/admin/EmptyState'
import { ErrorState } from '@/components/admin/ErrorState'
import { SeatMap } from '@/components/admin/SeatMap'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { authClient } from '@/lib/auth-client'
import { corridorLabel, formatDateTime, formatFare } from '@/lib/format'
import { useCreateBooking } from '@/lib/queries/bookings'
import { useTripSeats } from '@/lib/queries/trips'

/**
 * Protected seats + confirm (`/book/:tripId`).
 * Reuses shared SeatMap; confirm-on-book via POST /api/bookings.
 */
export function BookTripPage() {
  const { tripId } = useParams()
  const navigate = useNavigate()
  const { data: session } = authClient.useSession()
  const createBooking = useCreateBooking()
  const seatsQuery = useTripSeats(tripId)

  const [selectedSeats, setSelectedSeats] = useState([])
  const [passengerName, setPassengerName] = useState('')
  const [passengerPhone, setPassengerPhone] = useState('')
  const [prefilled, setPrefilled] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (prefilled || !session?.user) return
    const name = session.user.name?.trim() || ''
    const phone = session.user.phone?.trim() || ''
    if (name) setPassengerName(name)
    if (phone) setPassengerPhone(phone)
    setPrefilled(true)
  }, [session, prefilled])

  const trip = seatsQuery.data?.trip
  const route = trip?.route
  const fare = route?.fare ?? 0
  const currency = seatsQuery.data?.currency || 'BDT'
  const total = fare * selectedSeats.length
  const nameOk = Boolean(passengerName.trim())
  const phoneOk = Boolean(passengerPhone.trim())
  const canConfirm =
    selectedSeats.length > 0 && nameOk && phoneOk && !createBooking.isPending

  async function handleConfirm(event) {
    event.preventDefault()
    setFormError('')

    if (!tripId) {
      setFormError('Missing trip')
      return
    }
    if (selectedSeats.length === 0) {
      setFormError('Select at least one seat')
      return
    }
    if (!nameOk || !phoneOk) {
      setFormError('Passenger name and phone are required')
      return
    }

    try {
      const result = await createBooking.mutateAsync({
        tripId,
        seatNumbers: selectedSeats,
        passengerName: passengerName.trim(),
        passengerPhone: passengerPhone.trim(),
      })

      const code =
        result?.booking?.ticketCode || result?.booking?._id
      if (code) {
        navigate(`/tickets/${encodeURIComponent(code)}`)
        return
      }
      navigate('/my-trips')
    } catch (err) {
      if (err.status === 409) {
        setFormError(
          err.message || 'One or more seats were just taken. Pick again.',
        )
        const refreshed = await seatsQuery.refetch()
        const taken = new Set(
          (refreshed.data?.takenSeats || []).map((s) =>
            String(s).toUpperCase(),
          ),
        )
        setSelectedSeats((prev) =>
          prev.filter((seat) => !taken.has(String(seat).toUpperCase())),
        )
        return
      }
      setFormError(err.message || 'Could not confirm booking')
    }
  }

  if (seatsQuery.isPending && !seatsQuery.data) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-[28rem] w-full rounded-xl lg:col-span-8" />
          <Skeleton className="h-80 w-full rounded-xl lg:col-span-4" />
        </div>
      </main>
    )
  }

  if (seatsQuery.isError) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        <Button asChild variant="ghost" size="sm" className="-ml-2 w-fit">
          <Link to="/book">
            <ArrowLeftIcon /> Back to search
          </Link>
        </Button>
        <ErrorState
          message={seatsQuery.error?.message || 'Could not load seats.'}
          onRetry={() => seatsQuery.refetch()}
        />
      </main>
    )
  }

  if (!trip) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        <EmptyState
          title="Trip not found"
          description="This departure may no longer be bookable. Search again."
          action={
            <Button asChild variant="cta" size="sm">
              <Link to="/book">Search trips</Link>
            </Button>
          }
        />
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <Button asChild variant="ghost" size="icon" className="mt-0.5 shrink-0">
            <Link to="/book" aria-label="Back to search">
              <ArrowLeftIcon />
            </Link>
          </Button>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">
              Select seats
            </h1>
            <p className="text-sm text-muted-foreground">
              {corridorLabel(route)} · {formatDateTime(trip.departureAt)}
              {fare != null
                ? ` · ${formatFare(fare, currency)} / seat`
                : null}
            </p>
          </div>
        </div>
        {seatsQuery.data?.availableCount != null ? (
          <p className="font-mono text-xs tabular-nums text-muted-foreground">
            {seatsQuery.data.availableCount} seats left
          </p>
        ) : null}
      </div>

      <form
        onSubmit={handleConfirm}
        className="grid items-start gap-6 lg:grid-cols-12"
      >
        <div className="flex flex-col gap-6 lg:col-span-8">
          <section className="rounded-xl bg-card p-5 shadow-[var(--shadow-elevated)] sm:p-6">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <h2 className="font-display text-lg font-bold">Seat map</h2>
              <p className="text-sm text-muted-foreground">
                Standard coach · tap to select
              </p>
            </div>
            {seatsQuery.data?.availableCount === 0 ? (
              <EmptyState
                title="No seats left"
                description="This departure is fully booked. Search another time."
                action={
                  <Button asChild variant="outline" size="sm">
                    <Link to="/book">Search again</Link>
                  </Button>
                }
              />
            ) : (
              <SeatMap
                takenSeats={seatsQuery.data?.takenSeats || []}
                selectedSeats={selectedSeats}
                onChange={(next) => {
                  setSelectedSeats(next)
                  setFormError('')
                }}
                disabled={createBooking.isPending}
              />
            )}
          </section>

          <section className="rounded-xl bg-card p-5 shadow-[var(--shadow-elevated)] sm:p-6">
            <h2 className="mb-4 font-display text-lg font-bold">
              Passenger details
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="passengerName">Full name</Label>
                <Input
                  id="passengerName"
                  name="passengerName"
                  required
                  autoComplete="name"
                  value={passengerName}
                  onChange={(e) => {
                    setPassengerName(e.target.value)
                    setFormError('')
                  }}
                  disabled={createBooking.isPending}
                  className="bg-muted/50"
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="passengerPhone">Mobile phone</Label>
                <Input
                  id="passengerPhone"
                  name="passengerPhone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={passengerPhone}
                  onChange={(e) => {
                    setPassengerPhone(e.target.value)
                    setFormError('')
                  }}
                  disabled={createBooking.isPending}
                  className="bg-muted/50 font-mono"
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="flex flex-col overflow-hidden rounded-xl shadow-[var(--shadow-elevated)] lg:col-span-4 lg:sticky lg:top-20">
          <div className="flex flex-col gap-4 bg-primary-container p-5 text-on-primary-container sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-semibold">Ticket summary</h2>
              <span className="flex size-8 items-center justify-center rounded-md bg-secondary-container font-mono text-sm font-semibold tabular-nums text-on-secondary-container">
                {selectedSeats.length}
              </span>
            </div>

            <div className="rounded-xl bg-card p-4 text-foreground shadow-[var(--shadow-elevated)]">
              <p className="font-display text-lg font-bold leading-snug">
                {corridorLabel(route)}
              </p>
              <p className="mt-1 font-mono text-sm tabular-nums text-muted-foreground">
                {formatDateTime(trip.departureAt)}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground">Fare / seat</p>
                  <p className="font-mono tabular-nums">
                    {formatFare(fare, currency)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Seats</p>
                  <p className="font-mono tabular-nums">
                    {selectedSeats.length
                      ? [...selectedSeats].sort().join(', ')
                      : '—'}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-sm text-on-primary-container/85">
              Confirm-on-book — no online payment in v1.
            </p>
          </div>

          <div className="flex flex-col gap-4 bg-card p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="font-display text-xl font-extrabold tabular-nums">
                {formatFare(total, currency)}
              </span>
            </div>

            {formError ? (
              <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">
                {formError}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="cta"
              size="lg"
              className="w-full justify-between"
              disabled={!canConfirm}
            >
              <span>
                {createBooking.isPending ? 'Confirming…' : 'Confirm booking'}
              </span>
              <span className="font-display text-base font-bold tabular-nums">
                {formatFare(total, currency)}
              </span>
            </Button>
          </div>
        </aside>
      </form>
    </main>
  )
}
