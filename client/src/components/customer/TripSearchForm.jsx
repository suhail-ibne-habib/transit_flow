import { useState } from 'react'
import { ArrowLeftRightIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useActiveCities } from '@/lib/queries/cities'
import { cn } from '@/lib/utils'

function todayISODate() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const selectClass =
  'h-10 w-full rounded-md border border-border/40 bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50'

/**
 * Origin / destination / date search. Submits city Mongo ids + YYYY-MM-DD.
 * Remount with a `key` when URL params change so initial values refresh.
 */
export function TripSearchForm({
  fromCity: fromCityProp = '',
  toCity: toCityProp = '',
  date: dateProp = '',
  variant = 'hero',
  onSubmit,
  className,
}) {
  const { data, isPending, isError, error, refetch } = useActiveCities()
  const cities = data?.cities ?? []

  const [fromCity, setFromCity] = useState(fromCityProp)
  const [toCity, setToCity] = useState(toCityProp)
  const [date, setDate] = useState(dateProp || todayISODate())
  const [formError, setFormError] = useState('')

  const cityOptions = [...cities].sort((a, b) =>
    String(a.name || '').localeCompare(String(b.name || '')),
  )

  function swapCities() {
    setFromCity(toCity)
    setToCity(fromCity)
    setFormError('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    if (!fromCity || !toCity || !date) {
      setFormError('Choose origin, destination, and travel date.')
      return
    }
    if (fromCity === toCity) {
      setFormError('Origin and destination must be different.')
      return
    }

    onSubmit({ fromCity, toCity, date })
  }

  const isHero = variant === 'hero'
  const canSubmit = Boolean(fromCity && toCity && date && fromCity !== toCity)

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        isHero
          ? 'grid grid-cols-1 items-center gap-4 bg-secondary-container px-5 py-4 lg:grid-cols-12'
          : 'flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end',
        className,
      )}
      noValidate
    >
      {isHero ? (
        <div className="lg:col-span-2">
          <p className="font-display text-xl font-bold tracking-tight text-on-secondary-container">
            Find my route
          </p>
        </div>
      ) : null}

      <div
        className={cn(
          'flex flex-col gap-3 sm:flex-row sm:items-center',
          isHero ? 'lg:col-span-7' : 'flex-1',
        )}
      >
        <div className="min-w-0 flex-1">
          <Label htmlFor="trip-from" className="sr-only">
            From
          </Label>
          <select
            id="trip-from"
            className={selectClass}
            value={fromCity}
            onChange={(e) => {
              setFromCity(e.target.value)
              setFormError('')
            }}
            disabled={isPending || isError}
            required
          >
            <option value="">
              {isPending ? 'Loading cities…' : 'Departure city'}
            </option>
            {cityOptions.map((city) => (
              <option key={city._id} value={city._id}>
                {city.name}
                {city.code ? ` (${city.code})` : ''}
              </option>
            ))}
          </select>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="mx-auto shrink-0 rounded-full bg-card/80 text-on-secondary-container hover:bg-card sm:mx-0"
          aria-label="Swap departure and destination"
          onClick={swapCities}
          disabled={!fromCity && !toCity}
        >
          <ArrowLeftRightIcon className="size-4" />
        </Button>

        <div className="min-w-0 flex-1">
          <Label htmlFor="trip-to" className="sr-only">
            To
          </Label>
          <select
            id="trip-to"
            className={selectClass}
            value={toCity}
            onChange={(e) => {
              setToCity(e.target.value)
              setFormError('')
            }}
            disabled={isPending || isError}
            required
          >
            <option value="">
              {isPending ? 'Loading cities…' : 'Destination city'}
            </option>
            {cityOptions.map((city) => (
              <option key={city._id} value={city._id}>
                {city.name}
                {city.code ? ` (${city.code})` : ''}
              </option>
            ))}
          </select>
        </div>

        <div className={cn('min-w-0', isHero ? 'sm:w-40' : 'sm:w-44')}>
          <Label htmlFor="trip-date" className="sr-only">
            Travel date
          </Label>
          <Input
            id="trip-date"
            type="date"
            className="h-10 bg-card font-mono text-sm tabular-nums"
            value={date}
            min={todayISODate()}
            onChange={(e) => {
              setDate(e.target.value)
              setFormError('')
            }}
            required
          />
        </div>
      </div>

      <div
        className={cn(
          'flex flex-col gap-2',
          isHero ? 'lg:col-span-3 lg:items-end' : 'sm:ml-auto',
        )}
      >
        <Button
          type="submit"
          size="lg"
          className="w-full bg-foreground text-primary-foreground hover:bg-primary-container"
          disabled={!canSubmit || isPending || isError}
        >
          {isHero ? "Let's Go" : 'Search trips'}
        </Button>
      </div>

      {isError ? (
        <p
          className={cn(
            'text-sm text-destructive',
            isHero ? 'lg:col-span-12' : 'w-full',
          )}
          role="alert"
        >
          {error?.message || 'Could not load cities.'}{' '}
          <button
            type="button"
            className="font-semibold underline underline-offset-2"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </p>
      ) : null}

      {!isPending && !isError && cityOptions.length === 0 ? (
        <p
          className={cn(
            'text-sm text-muted-foreground',
            isHero ? 'lg:col-span-12' : 'w-full',
          )}
          role="status"
        >
          No active cities are available for search right now.
        </p>
      ) : null}

      {formError ? (
        <p
          className={cn(
            'text-sm text-destructive',
            isHero ? 'lg:col-span-12' : 'w-full',
          )}
          role="alert"
        >
          {formError}
        </p>
      ) : null}
    </form>
  )
}
