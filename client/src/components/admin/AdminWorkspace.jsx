import { cn } from '@/lib/utils'

export function AdminWorkspace({ children, rail, className }) {
  return (
    <div className={cn('flex min-h-0 flex-1', className)}>
      <div className="min-w-0 flex-1 overflow-y-auto px-5 py-6 md:px-8 lg:px-10">
        {children}
      </div>
      {rail || null}
    </div>
  )
}
