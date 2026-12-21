import { XIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function AdminRail({ title, badge, onClose, children, footer, className }) {
  return (
    <aside
      className={cn(
        'flex w-full shrink-0 flex-col bg-primary-container text-on-primary-container lg:w-[340px] xl:w-[380px]',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="font-display text-lg font-bold">{title}</h2>
          {badge ? (
            <span className="rounded-full bg-secondary-container px-2.5 py-0.5 text-xs font-semibold text-on-secondary-container">
              {badge}
            </span>
          ) : null}
        </div>
        {onClose ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-on-primary-container hover:bg-white/10 hover:text-on-primary-container"
            onClick={onClose}
            aria-label="Close panel"
          >
            <XIcon />
          </Button>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>

      {footer ? (
        <div className="border-t border-white/10 px-5 py-4">{footer}</div>
      ) : null}
    </aside>
  )
}
