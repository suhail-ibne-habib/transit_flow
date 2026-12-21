import { getStandardSeatRows } from '@/lib/seats'
import { cn } from '@/lib/utils'

const ROWS = getStandardSeatRows()

function SeatButton({ seatId, state, onToggle, disabled }) {
  const isSold = state === 'sold'
  const isSelected = state === 'selected'

  return (
    <button
      type="button"
      disabled={disabled || isSold}
      onClick={() => onToggle?.(seatId)}
      className={cn(
        'flex size-9 items-center justify-center rounded-md font-mono text-[11px] font-medium tabular-nums transition-[transform,background-color,color,box-shadow] duration-[120ms] ease-out',
        isSold &&
          'cursor-not-allowed bg-primary-container text-on-primary-container opacity-90',
        isSelected &&
          'bg-secondary-container text-on-secondary-container shadow-[var(--shadow-cta)] scale-[1.03]',
        !isSold &&
          !isSelected &&
          'bg-muted text-foreground hover:bg-accent active:scale-[0.97]',
        disabled && !isSold && 'pointer-events-none opacity-60',
      )}
      aria-label={`Seat ${seatId}${isSold ? ' sold' : isSelected ? ' selected' : ' available'}`}
      aria-pressed={isSelected}
    >
      {seatId}
    </button>
  )
}

export function SeatMap({
  takenSeats = [],
  selectedSeats = [],
  onChange,
  disabled = false,
  className,
}) {
  const taken = new Set(takenSeats.map((s) => String(s).toUpperCase()))
  const selected = new Set(selectedSeats.map((s) => String(s).toUpperCase()))

  function toggle(seatId) {
    if (disabled || taken.has(seatId)) return
    const next = new Set(selected)
    if (next.has(seatId)) next.delete(seatId)
    else next.add(seatId)
    onChange?.([...next])
  }

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-muted" /> Available
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-secondary-container" /> Selected
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-3 rounded-sm bg-primary-container" /> Sold
        </span>
      </div>

      <div className="mx-auto w-full max-w-sm rounded-2xl bg-card p-4 shadow-[var(--shadow-elevated)]">
        <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Front of coach
        </p>
        <div className="flex flex-col gap-2">
          {ROWS.map(({ row, left, right }) => (
            <div key={row} className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
              <div className="flex justify-end gap-1.5">
                {left.map((seatId) => (
                  <SeatButton
                    key={seatId}
                    seatId={seatId}
                    state={
                      taken.has(seatId)
                        ? 'sold'
                        : selected.has(seatId)
                          ? 'selected'
                          : 'available'
                    }
                    onToggle={toggle}
                    disabled={disabled}
                  />
                ))}
              </div>
              <span className="w-4 text-center font-mono text-[10px] text-muted-foreground tabular-nums">
                {row}
              </span>
              <div className="flex justify-start gap-1.5">
                {right.map((seatId) => (
                  <SeatButton
                    key={seatId}
                    seatId={seatId}
                    state={
                      taken.has(seatId)
                        ? 'sold'
                        : selected.has(seatId)
                          ? 'selected'
                          : 'available'
                    }
                    onToggle={toggle}
                    disabled={disabled}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
