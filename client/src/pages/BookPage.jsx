import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeftIcon } from 'lucide-react'
import { TripResultsList } from '@/components/customer/TripResultsList'
import { TripSearchForm } from '@/components/customer/TripSearchForm'
import { useSearchTrips } from '@/lib/queries/trips'

/**
 * Public trip search results (`/book?fromCity&toCity&date`).
 * Shareable URL; selecting a trip goes to protected `/book/:tripId`.
 */
export function BookPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  const fromCity = searchParams.get('fromCity') || ''
  const toCity = searchParams.get('toCity') || ''
  const date = searchParams.get('date') || ''
  const hasSearchParams = Boolean(fromCity && toCity && date)

  const search = useSearchTrips(
    { fromCity, toCity, date },
    { enabled: hasSearchParams },
  )

  function handleSearch(params) {
    setSearchParams(
      {
        fromCity: params.fromCity,
        toCity: params.toCity,
        date: params.date,
      },
      { replace: false },
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
      <section
        aria-label="Route selection"
        className="flex flex-col gap-4 rounded-xl bg-secondary-container p-5 shadow-[var(--shadow-elevated)] sm:p-6 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex items-center gap-3">
          <Link
            to="/"
            aria-label="Back to Home"
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-card/90 text-on-secondary-container transition-colors hover:bg-card"
          >
            <ArrowLeftIcon className="size-4" aria-hidden />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-on-secondary-container">
              Tickets & Fares
            </h1>
            <p className="text-sm text-on-secondary-container/85">
              Search departures, then pick seats after you sign in.
            </p>
          </div>
        </div>

        <TripSearchForm
          key={`${fromCity}|${toCity}|${date}`}
          variant="page"
          fromCity={fromCity}
          toCity={toCity}
          date={date}
          onSubmit={handleSearch}
          className="w-full lg:max-w-3xl"
        />
      </section>

      <section
        aria-label="Trip results"
        className="rounded-xl bg-card p-5 shadow-[var(--shadow-elevated)] sm:p-6"
      >
        <TripResultsList
          hasSearchParams={hasSearchParams}
          trips={search.data?.trips}
          route={search.data?.route}
          currency={search.data?.route?.currency || 'BDT'}
          isLoading={hasSearchParams && search.isLoading}
          isError={hasSearchParams && search.isError}
          error={search.error}
          onRetry={() => search.refetch()}
        />
      </section>
    </main>
  )
}
