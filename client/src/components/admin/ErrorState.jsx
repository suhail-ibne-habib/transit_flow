import { Button } from '@/components/ui/button'

export function ErrorState({ message, onRetry }) {
  return (
    <div
      className="flex flex-col items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/5 px-5 py-6"
      role="alert"
    >
      <p className="text-sm font-medium text-destructive">
        {message || 'Something went wrong loading this view.'}
      </p>
      {onRetry ? (
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  )
}
