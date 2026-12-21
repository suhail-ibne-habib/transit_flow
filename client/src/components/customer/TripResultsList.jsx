import { Link, useLocation } from 'react-router-dom'
import { EmptyState } from '@/components/admin/EmptyState'
import { ErrorState } from '@/components/admin/ErrorState'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { authClient } from '@/lib/auth-client'
import { returnToFromLocation } from '@/lib/auth-redirect'
import {
  corridorLabel,
  formatDate,
  formatFare,
  formatTime,
} from '@/lib/format'
import { cn } from '@/lib/utils'

function formatDurationMinutes(minutes) {
  if (minutes == null || Number.isNaN(Number(minutes))) return null
  const total = Math.max(0, Math.round(Number(minutes)))
  const hours = Math.floor(total / 60)
  const mins = total % 60
  if (hours <= 0) return `${mins}m`
  if (mins === 0) return `${hours}h`
  return `${hours}h ${mins}m`
}

function TripResultSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="flex flex-col gap-3 rounded-lg border-2 border-transparent bg-muted/70 p-4"
        >
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-2 h-6 w-24" />
        </div>
      ))}
    </div>
  )
}

/**
 * Trip search results with loading / empty / error states.
 * Selecting a trip goes to `/book/:tripId` (auth gate applies there).
 */
export function TripResultsList({
  trips,
  route,
  currency = 'BDT',
  isLoading,
  isError,
  error,
  onRetry,
  hasSearchParams,
}) {
  const location = useLocation()
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const signedIn = Boolean(session?.user)

  if (!hasSearchParams) {
    return (
      <EmptyState
        title="Search for a trip"
        description="Pick origin, destination, and date to see available departures."
      />
    )
  }

  if (isLoading) {
    return <TripResultSkeleton />
  }

  if (isError) {
    return (
      <ErrorState
        message={error?.message || 'Could not search trips.'}
        onRetry={onRetry}
      />
    )
  }

  const list = trips ?? []
  if (list.length === 0) {
    return (
      <EmptyState
        title="No trips on this date"
        description="Try another day, or swap origin and destination."
        action={
          <Button asChild variant="outline" size="sm">
            <Link to="/">Back to home</Link>
          </Button>
        }
      />
    )
  }

  const fare = route?.fare
  const duration = formatDurationMinutes(route?.estimatedDurationMinutes)
  const corridor = corridorLabel(list[0]?.route)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-bold tracking-tight">
            Choose departure
          </h2>
          <p className="text-sm text-muted-foreground">
            {corridor}
            {fare != null ? ` · ${formatFare(fare, currency)} / seat` : null}
          </p>
        </div>
        {!sessionPending && !signedIn ? (
          <Button asChild variant="cta" size="sm">
            <Link
              to="/login"
              state={{ from: returnToFromLocation(location) }}
            >
              Sign in to continue
            </Link>
          </Button>
        ) : null}
      </div>

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {list.map((trip, index) => {
          const tripFare = trip.route?.fare ?? fare
          const seatsPath = `/book/${trip._id}`

          return (
            <li key={trip._id}>
              <article
                className={cn(
                  'flex h-full flex-col justify-between gap-3 rounded-lg border-2 border-transparent bg-muted/70 p-4 transition-colors hover:border-border',
                  'animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both',
                )}
                style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-xs tabular-nums text-foreground">
                    {formatTime(trip.departureAt)}
                  </span>
                  <span className="rounded-full bg-card px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                    {formatDate(trip.departureAt)}
                  </span>
                </div>

                <div>
                  <p className="font-semibold text-foreground">
                    {corridorLabel(trip.route) || corridor}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Standard coach
                    {duration ? ` · ${duration}` : null}
                    {' · reserved seats'}
                  </p>
                </div>

                <div className="flex items-end justify-between gap-3">
                  <p className="font-display text-lg font-bold tabular-nums text-primary">
                    {formatFare(tripFare, currency)}
                  </p>
                  <Button asChild size="sm" variant={signedIn ? 'default' : 'cta'}>
                    <Link to={seatsPath}>
                      {signedIn ? 'Select seats' : 'Sign in to continue'}
                    </Link>
                  </Button>
                </div>
              </article>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
