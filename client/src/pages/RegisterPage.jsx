import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { authClient } from '@/lib/auth-client'
import { isCustomerBookingReturnPath } from '@/lib/auth-redirect'

export function RegisterPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'
  const { data: session, isPending: sessionPending } = authClient.useSession()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  // Same post-auth race recovery as LoginPage when ProtectedRoute sent us here.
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
    const trimmedPhone = phone.trim()

    const { error: signUpError } = await authClient.signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      ...(trimmedPhone ? { phone: trimmedPhone } : {}),
    })

    if (signUpError) {
      setPending(false)
      setError(signUpError.message || 'Could not register')
      return
    }

    await authClient.getSession()
    setPending(false)
    navigate(callbackURL, { replace: true })
  }

  const continueCopy = isCustomerBookingReturnPath(from)

  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 px-4 py-16">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight">Register</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {continueCopy
            ? 'Create an account to continue booking.'
            : 'Create a customer account to book tickets.'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Name</span>
          <Input
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>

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
          <span className="font-medium">
            Phone <span className="font-normal text-muted-foreground">(optional)</span>
          </span>
          <Input
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="For booking contact"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Password</span>
          <Input
            type="password"
            required
            autoComplete="new-password"
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span className="text-xs text-muted-foreground">At least 8 characters</span>
        </label>

        {error ? (
          <p className="text-sm text-destructive" role="alert">
            {error}
          </p>
        ) : null}

        <Button type="submit" disabled={pending}>
          {pending ? 'Creating account…' : 'Create account'}
        </Button>
      </form>

      <p className="text-sm text-muted-foreground">
        Already registered?{' '}
        <Link
          to="/login"
          state={{ from }}
          className="text-foreground underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </main>
  )
}
