import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const STYLES = {
  confirmed: 'border-transparent bg-success/15 text-success',
  cancelled: 'border-transparent bg-destructive/15 text-destructive',
  active: 'border-transparent bg-success/15 text-success',
  inactive: 'border-transparent bg-muted text-muted-foreground',
  scheduled: 'border-transparent bg-amber-tint text-on-amber-tint',
  departed: 'border-transparent bg-primary/10 text-primary',
}

export function StatusBadge({ status, className }) {
  const key = String(status || '').toLowerCase()
  const label = key ? key.charAt(0).toUpperCase() + key.slice(1) : '—'

  return (
    <Badge
      variant="outline"
      className={cn(
        'rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize tracking-wide',
        STYLES[key],
        className,
      )}
    >
      {label}
    </Badge>
  )
}
