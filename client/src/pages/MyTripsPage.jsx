import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { TicketIcon } from 'lucide-react'
import { EmptyState } from '@/components/admin/EmptyState'
import { ErrorState } from '@/components/admin/ErrorState'
import { BoardingPassRail } from '@/components/customer/BoardingPassRail'
import { TripBookingCard } from '@/components/customer/TripBookingCard'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { authClient } from '@/lib/auth-client'
import { useMyBookings } from '@/lib/queries/bookings'
import { cn } from '@/lib/utils'

const TABS = [
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
]

function initialsFromName(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return '?'
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase()
}

function departureMs(booking) {
  const raw = booking?.trip?.departureAt
  if (!raw) return null
  const t = new Date(raw).getTime()
  return Number.isNaN(t) ? null : t
}

function isUpcomingBooking(booking, now = Date.now()) {
  if (booking?.status !== 'confirmed') return false
  const ms = departureMs(booking)
  if (ms == null) return true
  return ms >= now
}

function sortByDeparture(a, b, direction = 'asc') {
  const am = departureMs(a) ?? 0
  const bm = departureMs(b) ?? 0
  return direction === 'asc' ? am - bm : bm - am
}

/**
 * Protected My Trips (`/my-trips`) — layout from user_profile.html.
 * Skips loyalty points, SMS/email toggles, and account-prefs mock blocks.
 */
export function MyTripsPage() {
  const { data: session } = authClient.useSession()
  const user = session?.user
  const bookingsQuery = useMyBookings()
  const [tab, setTab] = useState('upcoming')
  const [selectedId, setSelectedId] = useState(null)

  const currency = bookingsQuery.data?.currency || 'BDT'
  const bookings = bookingsQuery.data?.bookings || []

  const { upcoming, past } = useMemo(() => {
    const now = Date.now()
    const up = []
    const pa = []
    for (const b of bookings) {
      if (isUpcomingBooking(b, now)) up.push(b)
      else pa.push(b)
    }
    up.sort((a, b) => sortByDeparture(a, b, 'asc'))
    pa.sort((a, b) => sortByDeparture(a, b, 'desc'))
    return { upcoming: up, past: pa }
  }, [bookings])

  const activeList = tab === 'upcoming' ? upcoming : past

  useEffect(() => {
    if (upcoming.length === 0) {
      if (selectedId != null) setSelectedId(null)
      return
    }
    const stillValid = upcoming.some((b) => b._id === selectedId)
    if (!stillValid) {
      setSelectedId(upcoming[0]._id)
    }
  }, [upcoming, selectedId])

  const selectedBooking =
    upcoming.find((b) => b._id === selectedId) || upcoming[0] || null

  const displayName = user?.name?.trim() || 'Traveler'
  const email = user?.email?.trim() || ''

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      {/* Traveler identity */}
      <section className="flex flex-col justify-between gap-4 rounded-xl bg-card p-5 shadow-[var(--shadow-elevated)] sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-4">
          <div
            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-container font-display text-xl font-bold text-on-primary-container"
            aria-hidden
          >
            {initialsFromName(displayName)}
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-2xl font-bold tracking-tight text-foreground">
              {displayName}
            </h1>
            <p className="text-sm text-muted-foreground">
              {email || 'Your confirmed and cancelled bookings'}
            </p>
          </div>
        </div>
        <Button
          asChild
          className="bg-secondary-container text-on-secondary-container shadow-[var(--shadow-cta)] hover:bg-secondary-container/90"
        >
          <Link to="/book">
            <TicketIcon className="size-4" aria-hidden />
            Book new trip
          </Link>
        </Button>
      </section>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          <div
            className="flex flex-wrap gap-2 rounded-xl bg-card p-2 shadow-[var(--shadow-elevated)]"
            role="tablist"
            aria-label="Trip lists"
          >
            {TABS.map((t) => {
              const count = t.id === 'upcoming' ? upcoming.length : past.length
              const active = tab === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    'rounded-md px-4 py-2 text-sm font-semibold transition-colors',
                    active
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-muted text-muted-foreground hover:bg-accent',
                  )}
                >
                  {t.label} ({count})
                </button>
              )
            })}
          </div>

          {bookingsQuery.isPending && bookings.length === 0 ? (
            <div className="flex flex-col gap-3" aria-busy="true">
              <Skeleton className="h-36 w-full rounded-xl" />
              <Skeleton className="h-36 w-full rounded-xl" />
            </div>
          ) : null}

          {bookingsQuery.isError ? (
            <ErrorState
              message={
                bookingsQuery.error?.message || 'Could not load your trips'
              }
              onRetry={() => bookingsQuery.refetch()}
            />
          ) : null}

          {!bookingsQuery.isPending &&
          !bookingsQuery.isError &&
          activeList.length === 0 ? (
            <EmptyState
              title={
                tab === 'upcoming' ? 'No upcoming trips' : 'No past trips yet'
              }
              description={
                tab === 'upcoming'
                  ? 'Search a corridor and confirm seats to see trips here.'
                  : 'Completed and cancelled bookings will appear in this list.'
              }
              action={
                tab === 'upcoming' ? (
                  <Button asChild>
                    <Link to="/book">Find a trip</Link>
                  </Button>
                ) : null
              }
            />
          ) : null}

          {!bookingsQuery.isError && activeList.length > 0 ? (
            <section
              role="tabpanel"
              aria-label={tab === 'upcoming' ? 'Upcoming trips' : 'Past trips'}
              className={cn(
                'flex flex-col',
                tab === 'past'
                  ? 'divide-y divide-border/60 rounded-xl bg-card px-5 shadow-[var(--shadow-elevated)] sm:px-6'
                  : 'gap-4',
              )}
            >
              {activeList.map((booking) => (
                <TripBookingCard
                  key={booking._id}
                  booking={booking}
                  currency={currency}
                  compact={tab === 'past'}
                  selected={
                    tab === 'upcoming' && selectedBooking?._id === booking._id
                  }
                  onSelectPass={
                    tab === 'upcoming'
                      ? (b) => setSelectedId(b._id)
                      : undefined
                  }
                />
              ))}
            </section>
          ) : null}
        </div>

        <div className="lg:col-span-4">
          <BoardingPassRail
            booking={
              selectedBooking?.status === 'confirmed' ? selectedBooking : null
            }
            currency={currency}
          />
        </div>
      </div>
    </main>
  )
}
