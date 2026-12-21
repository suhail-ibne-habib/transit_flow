import { useEffect, useState } from 'react'
import { BusFrontIcon, LockIcon, MailIcon } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'
import { isCustomerBookingReturnPath } from '@/lib/auth-redirect'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'
  const isAdminLogin =
    typeof from === 'string' && from.startsWith('/admin')
  const continueBooking = isCustomerBookingReturnPath(from)
  const { data: session, isPending: sessionPending } = authClient.useSession()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  // Recover from post-sign-in race where session lands after a stale redirect to /login.
  // Only when ProtectedRoute sent us here (state.from); plain /login visits stay put.
  useEffect(() => {
    if (sessionPending || !session?.user) return
    if (!location.state?.from) return
    navigate(from, { replace: true })
  }, [session, sessionPending, from, location.state, navigate])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setPending(true)

    const callbackURL = typeof from === 'string' ? from : '/'
    const { error: signInError } = await authClient.signIn.email({
      email: email.trim(),
      password,
      callbackURL,
    })

    if (signInError) {
      setPending(false)
      setError(signInError.message || 'Could not sign in')
      return
    }

    // Ensure client session cache is warm before client-side navigation.
    await authClient.getSession()
    setPending(false)
    navigate(callbackURL, { replace: true })
  }

  if (isAdminLogin) {
    return (
      <main className="relative flex min-h-svh items-center justify-center bg-[radial-gradient(#c5c5d6_1px,transparent_1px)] bg-[size:18px_18px] bg-background px-4 py-10">
        <div className="flex w-full max-w-4xl overflow-hidden rounded-3xl bg-card shadow-[var(--shadow-elevated)]">
          <div className="flex w-full flex-col justify-center px-8 py-10 md:w-1/2 md:px-10">
            <div className="mb-8 flex flex-wrap items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <BusFrontIcon className="size-5" />
              </span>
              <span className="font-display text-xl font-extrabold text-primary">
                TransitFlow
              </span>
              <span className="rounded-full bg-amber-tint px-2.5 py-0.5 text-xs font-semibold text-on-amber-tint">
                Admin Console
              </span>
            </div>

            <h1 className="font-display text-3xl font-extrabold tracking-tight">
              Sign in to operations
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Access schedules, passenger manifests, and counter ticketing.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="admin-email">Work email</Label>
                <div className="relative">
                  <MailIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="admin-password">Password</Label>
                <div className="relative">
                  <LockIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="admin-password"
                    type="password"
                    required
                    autoComplete="current-password"
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9"
                    placeholder="Enter your password"
                  />
                </div>
              </div>

              {error ? (
                <p className="text-sm text-destructive" role="alert">
                  {error}
                </p>
              ) : null}

              <Button type="submit" variant="cta" size="lg" disabled={pending}>
                {pending ? 'Signing in…' : 'Sign in to console'}
              </Button>
            </form>
          </div>

          <div className="hidden bg-primary-container p-8 text-on-primary-container md:flex md:w-1/2 md:flex-col md:justify-between">
            <div>
              <p className="font-display text-lg font-bold">Dispatch desk</p>
              <p className="mt-2 text-sm text-on-primary-container/80">
                Issue walk-in tickets, review confirmed bookings, and keep
                corridors on schedule — no payment gateway in v1.
              </p>
            </div>
            <div className="rounded-2xl bg-card p-5 text-card-foreground shadow-[var(--shadow-elevated)]">
              <p className="font-display text-lg font-bold">Counter tips</p>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                <li>Phone is required for walk-in passengers.</li>
                <li>Fare is locked from the route at issue time.</li>
                <li>Cancelling a ticket frees those seats immediately.</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-16">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Log in</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {continueBooking
            ? 'Sign in to continue booking your seats.'
            : 'Use your Transit Flow account.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Email</span>
          <Input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Password</span>
          <Input
            type="password"
            required
            autoComplete="current-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" disabled={pending}>
          {pending
            ? 'Signing in…'
            : continueBooking
              ? 'Sign in to continue'
              : 'Sign in'}
        </Button>
      </form>

      <p className="text-sm text-muted-foreground">
        No account?{' '}
        <Link
          to="/register"
          state={{ from }}
          className="text-foreground underline-offset-4 hover:underline"
        >
          Register
        </Link>
      </p>
    </main>
  )
}
