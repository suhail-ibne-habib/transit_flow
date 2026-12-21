import { useIsFetching } from '@tanstack/react-query'

export function GlobalFetchingBar() {
  const fetching = useIsFetching()

  if (!fetching) return null

  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-50 h-0.5 overflow-hidden bg-primary/10"
      aria-hidden
    >
      <div className="h-full w-1/3 animate-[fetch-slide_1.1s_ease-in-out_infinite] bg-secondary-container" />
      <style>{`
        @keyframes fetch-slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(400%); }
        }
      `}</style>
    </div>
  )
}
