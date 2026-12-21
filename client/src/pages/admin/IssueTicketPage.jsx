import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon } from 'lucide-react'
import { AdminRail } from '@/components/admin/AdminRail'
import { AdminWorkspace } from '@/components/admin/AdminWorkspace'
import { EmptyState } from '@/components/admin/EmptyState'
import { ErrorState } from '@/components/admin/ErrorState'
import { PageHeader } from '@/components/admin/PageHeader'
import { SeatMap } from '@/components/admin/SeatMap'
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
import { corridorLabel, formatDateTime, formatFare } from '@/lib/format'
import { useIssueTicket } from '@/lib/queries/bookings'
import { useTripSeats, useTrips } from '@/lib/queries/trips'

export function IssueTicketPage() {
  const navigate = useNavigate()
  const tripsQuery = useTrips({ isActive: 'true', status: 'scheduled' })
  const issueTicket = useIssueTicket()

  const [tripId, setTripId] = useState('')
  const [selectedSeats, setSelectedSeats] = useState([])
  const [passengerName, setPassengerName] = useState('')
  const [passengerPhone, setPassengerPhone] = useState('')
  const [email, setEmail] = useState('')
  const [formError, setFormError] = useState('')

  const seatsQuery = useTripSeats(tripId, { enabled: Boolean(tripId) })

  const trips = tripsQuery.data?.trips || []
  const selectedTrip = useMemo(
    () => trips.find((t) => t._id === tripId),
    [trips, tripId],
  )
  const fare = selectedTrip?.route?.fare ?? 0
  const currency = 'BDT'
  const total = fare * selectedSeats.length

  function onTripChange(id) {
    setTripId(id)
    setSelectedSeats([])
    setFormError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    if (!tripId) {
      setFormError('Select a trip first')
      return
    }
    if (selectedSeats.length === 0) {
      setFormError('Select at least one seat')
      return
    }

    try {
      const result = await issueTicket.mutateAsync({
        tripId,
        seatNumbers: selectedSeats,
        passengerName: passengerName.trim(),
        passengerPhone: passengerPhone.trim(),
        ...(email.trim() ? { email: email.trim() } : {}),
      })

      const code = result?.booking?.ticketCode
      const createdNote = result?.customerCreated
        ? ' A new customer account was created.'
        : ''
      window.alert(
        `Ticket ${code} issued.${createdNote}`.trim(),
      )
      navigate('/admin/bookings', {
        state: { selectedBookingId: result?.booking?._id },
      })
    } catch (err) {
      setFormError(err.message || 'Could not issue ticket')
    }
  }

  return (
    <AdminWorkspace
      rail={
        selectedTrip ? (
          <AdminRail
            title="Issue summary"
            badge={
              selectedSeats.length
                ? `${selectedSeats.length} seat${selectedSeats.length === 1 ? '' : 's'}`
                : undefined
            }
          >
            <div className="space-y-4 text-sm">
              <div>
                <p className="text-on-primary-container/70">Corridor</p>
                <p className="font-display text-lg font-bold">
                  {corridorLabel(selectedTrip.route)}
                </p>
              </div>
              <div>
                <p className="text-on-primary-container/70">Departure</p>
                <p className="font-mono tabular-nums">
                  {formatDateTime(selectedTrip.departureAt)}
                </p>
              </div>
              <div>
                <p className="text-on-primary-container/70">Fare / seat</p>
                <p className="font-mono tabular-nums">
                  {formatFare(fare, currency)}
                </p>
              </div>
              <div>
                <p className="text-on-primary-container/70">Seats</p>
                <p className="font-mono tabular-nums">
                  {selectedSeats.length ? selectedSeats.join(', ') : '—'}
                </p>
              </div>
              <div className="rounded-xl bg-white/10 px-4 py-3">
                <p className="text-on-primary-container/70">Total</p>
                <p className="font-display text-2xl font-extrabold tabular-nums">
                  {formatFare(total, currency)}
                </p>
              </div>
            </div>
          </AdminRail>
        ) : null
      }
    >
      <div className="mb-4">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/admin/bookings">
            <ArrowLeftIcon /> Back to bookings
          </Link>
        </Button>
      </div>

      <PageHeader
        title="Issue ticket"
        description="Counter sale — confirm seats and passenger details. Cash collected offline."
      />

      {tripsQuery.isPending && !tripsQuery.data ? (
        <Skeleton className="h-40 w-full rounded-2xl" />
      ) : tripsQuery.isError ? (
        <ErrorState
          message={tripsQuery.error.message}
          onRetry={() => tripsQuery.refetch()}
        />
      ) : trips.length === 0 ? (
        <EmptyState
          title="No bookable trips"
          description="Create an active scheduled trip before issuing tickets."
          action={
            <Button asChild variant="cta" size="sm">
              <Link to="/admin/trips">Go to trips</Link>
            </Button>
          }
        />
      ) : (
        <form className="space-y-8" onSubmit={handleSubmit}>
          <section className="max-w-xl space-y-2">
            <Label>Trip</Label>
            <Select value={tripId || undefined} onValueChange={onTripChange}>
              <SelectTrigger className="w-full bg-card">
                <SelectValue placeholder="Select departure" />
              </SelectTrigger>
              <SelectContent>
                {trips.map((trip) => (
                  <SelectItem key={trip._id} value={trip._id}>
                    {corridorLabel(trip.route)} · {formatDateTime(trip.departureAt)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </section>

          {tripId ? (
            <section>
              <h2 className="mb-3 font-display text-lg font-bold">Seat map</h2>
              {seatsQuery.isPending ? (
                <Skeleton className="mx-auto h-80 w-full max-w-sm rounded-2xl" />
              ) : seatsQuery.isError ? (
                <ErrorState
                  message={seatsQuery.error.message}
                  onRetry={() => seatsQuery.refetch()}
                />
              ) : (
                <SeatMap
                  takenSeats={seatsQuery.data?.takenSeats || []}
                  selectedSeats={selectedSeats}
                  onChange={setSelectedSeats}
                  disabled={issueTicket.isPending}
                />
              )}
            </section>
          ) : null}

          <section className="grid max-w-xl gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="passengerName">Passenger name</Label>
              <Input
                id="passengerName"
                required
                value={passengerName}
                onChange={(e) => setPassengerName(e.target.value)}
                className="bg-card"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="passengerPhone">Phone</Label>
              <Input
                id="passengerPhone"
                required
                value={passengerPhone}
                onChange={(e) => setPassengerPhone(e.target.value)}
                className="bg-card font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email (optional)</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-card"
              />
            </div>
          </section>

          {formError ? (
            <p className="text-sm text-destructive" role="alert">
              {formError}
            </p>
          ) : null}

          <Button
            type="submit"
            variant="cta"
            size="lg"
            disabled={issueTicket.isPending || !tripId || selectedSeats.length === 0}
          >
            {issueTicket.isPending
              ? 'Issuing…'
              : `Confirm ${selectedSeats.length || ''} seat${
                  selectedSeats.length === 1 ? '' : 's'
                } · ${formatFare(total, currency)}`}
          </Button>
        </form>
      )}
    </AdminWorkspace>
  )
}
