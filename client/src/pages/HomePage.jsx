import { Link, useNavigate } from 'react-router-dom'
import { ArrowRightIcon, CheckCircle2Icon, TicketIcon } from 'lucide-react'
import { TripSearchForm } from '@/components/customer/TripSearchForm'
import { Button } from '@/components/ui/button'

const HERO_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBIWfxMnY4dPIExdT940cUBtNH4G94UBnQldHUJqpBjockqHrZ_Cml3-oGvts96-ITu6aVsIKGjOykazVuqI9aZ4-8bmz9I-6_8rukLysv931NkOUak8kEZlmA9uZEC7Eue8ERQwWYgyQyD07v5Na6vF2IWk_-5i2pfl6M_EyYAq3JdueTEkvzMxOGULsUnhkUoRHDp0D87QjyhENgu9ufwaiouJdywDcc3ZQaY326wrfqb16Y9wZr5Nw'

function buildBookSearch({ fromCity, toCity, date }) {
  const params = new URLSearchParams({ fromCity, toCity, date })
  return `/book?${params.toString()}`
}

export function HomePage() {
  const navigate = useNavigate()

  return (
    <main className="flex flex-col">
      {/* Full-bleed hero — brand-forward composition from home.html */}
      <section className="relative flex min-h-[380px] items-center overflow-hidden bg-foreground lg:min-h-[460px]">
        <img
          src={HERO_IMAGE}
          alt="TransitFlow express coach on a sunlit highway"
          className="absolute inset-0 size-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-foreground/90 via-foreground/50 to-transparent" />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="flex max-w-lg flex-col gap-4 animate-in fade-in-0 slide-in-from-left-4 duration-500 fill-mode-both">
            <p className="font-display text-sm font-bold uppercase tracking-[0.2em] text-secondary-container">
              TransitFlow
            </p>
            <h1 className="font-display text-[1.875rem] font-extrabold leading-[1.2] tracking-tight text-primary-foreground text-balance md:text-4xl md:leading-tight">
              Let&apos;s explore every destination
            </h1>
            <p className="max-w-md text-base text-primary-foreground/90 text-pretty">
              Comfortable express coaches, live seat selection, and reliable
              intercity departures — confirm on book, no online payment.
            </p>
          </div>
        </div>
      </section>

      {/* Overlapping amber search bar */}
      <section className="relative z-20 mx-auto -mt-12 w-full max-w-5xl px-4 sm:px-6">
        <div className="overflow-hidden rounded-lg shadow-[var(--shadow-elevated)] animate-in fade-in-0 slide-in-from-bottom-3 duration-500 fill-mode-both">
          <TripSearchForm
            variant="hero"
            onSubmit={(params) => navigate(buildBookSearch(params))}
          />
        </div>
      </section>

      {/* Lean service strip — one job: point to booking */}
      <section className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            to="/book"
            className="group flex flex-col items-center gap-3 rounded-lg bg-card p-6 text-center shadow-[var(--shadow-elevated)] transition-transform hover:-translate-y-0.5"
          >
            <TicketIcon className="size-8 text-secondary" aria-hidden />
            <span className="font-semibold text-foreground">Tickets & Fares</span>
            <span className="flex size-8 items-center justify-center rounded-md bg-secondary-container text-on-secondary-container transition-colors group-hover:bg-primary-container group-hover:text-on-primary-container">
              <ArrowRightIcon className="size-4" aria-hidden />
            </span>
          </Link>

          <div className="flex flex-col items-center gap-3 rounded-lg bg-card p-6 text-center shadow-[var(--shadow-elevated)]">
            <CheckCircle2Icon className="size-8 text-secondary" aria-hidden />
            <span className="font-semibold text-foreground">Reserved seat map</span>
            <span className="text-sm text-muted-foreground">
              Pick your seats before you confirm
            </span>
          </div>

          <div className="flex flex-col items-center gap-3 rounded-lg bg-card p-6 text-center shadow-[var(--shadow-elevated)]">
            <CheckCircle2Icon className="size-8 text-secondary" aria-hidden />
            <span className="font-semibold text-foreground">Confirm on book</span>
            <span className="text-sm text-muted-foreground">
              Instant ticket code — pay at the counter if needed
            </span>
          </div>
        </div>
      </section>

      {/* About band */}
      <section className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6">
        <div className="overflow-hidden rounded-xl bg-secondary-container px-6 py-8 sm:px-8 sm:py-10">
          <div className="flex max-w-xl flex-col gap-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-on-secondary-container md:text-3xl">
              About TransitFlow
            </h2>
            <p className="text-sm text-on-secondary-container/90 text-pretty sm:text-base">
              Intercity coaches with a fixed standard seat map, corridor fares,
              and printable tickets. Sign in to book seats and manage My Trips.
            </p>
            <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {[
                'Reserved seat map',
                'Fare snapshot on ticket',
                'Unique ticket code',
                'Counter walk-in issue',
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm font-semibold text-on-secondary-container"
                >
                  <CheckCircle2Icon className="size-4 shrink-0" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
            <div className="pt-1">
              <Button
                asChild
                className="bg-foreground text-primary-foreground hover:bg-primary-container"
              >
                <Link to="/book">Book your trip</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
