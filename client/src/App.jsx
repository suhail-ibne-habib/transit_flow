import { Button } from '@/components/ui/button'

function App() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
        Transit Flow
      </p>
      <h1 className="text-4xl font-semibold tracking-tight text-foreground">
        Scaffold ready
      </h1>
      <p className="max-w-md text-muted-foreground">
        Phase 0 is up. Client (Vite + Tailwind + shadcn) and API (Express +
        MongoDB) are wired for the next build phases.
      </p>
      <Button type="button" variant="outline">
        shadcn/ui wired
      </Button>
    </main>
  )
}

export default App
