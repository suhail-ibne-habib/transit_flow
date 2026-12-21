import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'

const linkClass = ({ isActive }) =>
  cn(
    'font-sans text-sm font-semibold tracking-wide transition-colors pb-1',
    isActive
      ? 'text-primary border-b-2 border-secondary-container'
      : 'text-muted-foreground hover:text-primary border-b-2 border-transparent',
  )

/**
 * Primary customer nav links. My Trips only when a session exists.
 * @param {{ showMyTrips?: boolean, showAdmin?: boolean, className?: string, onNavigate?: () => void }} props
 */
export function CustomerNavLinks({
  showMyTrips = false,
  showAdmin = false,
  className,
  onNavigate,
}) {
  return (
    <nav className={cn('flex items-center gap-6', className)} aria-label="Primary">
      <NavLink to="/" end className={linkClass} onClick={onNavigate}>
        Home
      </NavLink>
      <NavLink to="/book" className={linkClass} onClick={onNavigate}>
        Tickets & Fares
      </NavLink>
      {showMyTrips ? (
        <NavLink to="/my-trips" className={linkClass} onClick={onNavigate}>
          My Trips
        </NavLink>
      ) : null}
      {showAdmin ? (
        <NavLink to="/admin" className={linkClass} onClick={onNavigate}>
          Admin
        </NavLink>
      ) : null}
    </nav>
  )
}
