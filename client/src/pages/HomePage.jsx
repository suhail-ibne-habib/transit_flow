import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'

export function HomePage() {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-16">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
        Transit Flow
      </p>
      <h1 className="text-4xl font-semibold tracking-tight text-foreground">
        Bus tickets, confirmed on book
      </h1>
      <p className="max-w-xl text-muted-foreground">
        Phase 1 auth is live. Register as a customer, or sign in with the seeded
        admin to open the admin panel.
      </p>

      <div className="flex flex-wrap gap-3">
        {isPending ? null : user ? (
          user.role === 'admin' ? (
            <Button asChild>
              <Link to="/admin">Open admin</Link>
            </Button>
          ) : (
            <Button variant="outline" disabled>
              Signed in as {user.name || user.email}
            </Button>
          )
        ) : (
          <>
            <Button asChild>
              <Link to="/register">Create account</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/login">Log in</Link>
            </Button>
          </>
        )}
      </div>
    </main>
  )
}
