import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * Auth cluster for customer chrome: Log in / Register, or name + Log out.
 * @param {{
 *   user?: { name?: string, email?: string, role?: string } | null,
 *   isPending?: boolean,
 *   onLogout?: () => void | Promise<void>,
 *   variant?: 'utility' | 'header',
 *   className?: string,
 * }} props
 */
export function CustomerAuthActions({
  user = null,
  isPending = false,
  onLogout,
  variant = 'header',
  className,
}) {
  const isUtility = variant === 'utility'
  const displayName = user?.name || user?.email || ''

  if (isPending) {
    return (
      <span
        className={cn(
          'text-xs',
          isUtility ? 'text-primary-foreground/70' : 'text-muted-foreground',
          className,
        )}
      >
        …
      </span>
    )
  }

  if (user) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <span
          className={cn(
            'hidden truncate text-xs sm:inline',
            isUtility ? 'max-w-[10rem] font-semibold text-secondary-container' : 'max-w-[12rem] text-muted-foreground',
          )}
          title={displayName}
        >
          {displayName}
          {user.role === 'admin' ? ' · admin' : ''}
        </span>
        <Button
          type="button"
          variant={isUtility ? 'ghost' : 'outline'}
          size="sm"
          onClick={onLogout}
          className={
            isUtility
              ? 'h-8 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground'
              : undefined
          }
        >
          Log out
        </Button>
      </div>
    )
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Button
        asChild
        variant="ghost"
        size="sm"
        className={
          isUtility
            ? 'h-8 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground'
            : undefined
        }
      >
        <Link to="/login">Log in</Link>
      </Button>
      <Button asChild size="sm" variant={isUtility ? 'cta' : 'default'} className={isUtility ? 'h-8' : undefined}>
        <Link to="/register">Register</Link>
      </Button>
    </div>
  )
}
