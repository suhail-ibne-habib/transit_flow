import { Link, NavLink } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'

export function AppNav() {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user

  async function handleLogout() {
    await authClient.signOut()
  }

  return (
    <header className="border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-4 px-4">
        <Link to="/" className="text-sm font-semibold tracking-tight text-foreground">
          Transit Flow
        </Link>

        <nav className="flex items-center gap-1 text-sm">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `rounded-md px-3 py-1.5 ${isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`
            }
            end
          >
            Home
          </NavLink>
          {user?.role === 'admin' ? (
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `rounded-md px-3 py-1.5 ${isActive ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground'}`
              }
            >
              Admin
            </NavLink>
          ) : null}
        </nav>

        <div className="flex items-center gap-2">
          {isPending ? (
            <span className="text-xs text-muted-foreground">…</span>
          ) : user ? (
            <>
              <span className="hidden text-xs text-muted-foreground sm:inline">
                {user.name || user.email}
                {user.role === 'admin' ? ' · admin' : ''}
              </span>
              <Button type="button" variant="outline" size="sm" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/register">Register</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
