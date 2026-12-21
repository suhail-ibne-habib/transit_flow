import { BusFrontIcon, MapPinnedIcon, RouteIcon, TicketIcon } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { GlobalFetchingBar } from '@/components/GlobalFetchingBar'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/admin/bookings', label: 'Bookings', icon: TicketIcon, end: false },
  { to: '/admin/routes', label: 'Routes', icon: RouteIcon, end: true },
  { to: '/admin/trips', label: 'Trips', icon: BusFrontIcon, end: true },
  { to: '/admin/cities', label: 'Cities', icon: MapPinnedIcon, end: true },
]

function navClass({ isActive }) {
  return cn(
    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors duration-[120ms]',
    isActive
      ? 'bg-primary/10 text-primary'
      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
  )
}

export function AdminLayout() {
  const navigate = useNavigate()
  const { data: session } = authClient.useSession()
  const user = session?.user
  const initials = (user?.name || user?.email || 'A')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  async function handleSignOut() {
    await authClient.signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="relative flex min-h-svh bg-background">
      <GlobalFetchingBar />

      <aside className="flex w-[220px] shrink-0 flex-col border-r border-border/60 bg-card px-3 py-5 md:w-[240px]">
        <NavLink
          to="/admin"
          end
          className="mb-8 flex items-center gap-2.5 px-2 transition-opacity hover:opacity-90"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[var(--shadow-elevated)]">
            <BusFrontIcon className="size-5" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-primary">
            TransitFlow
          </span>
        </NavLink>

        <nav className="flex flex-1 flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={navClass}>
              <Icon className="size-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-4 rounded-xl bg-muted/80 px-3 py-3">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-container text-xs font-semibold text-on-primary-container">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {user?.name || 'Admin'}
              </p>
              <p className="truncate text-xs text-muted-foreground">Operator</p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="mt-2 h-8 w-full justify-start px-1 text-muted-foreground"
            onClick={handleSignOut}
          >
            Sign out
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </div>
    </div>
  )
}
