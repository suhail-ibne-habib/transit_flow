import { authClient } from '@/lib/auth-client'

export function AdminPage() {
  const { data: session } = authClient.useSession()
  const user = session?.user

  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-16">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">
        Admin
      </p>
      <h1 className="text-3xl font-semibold tracking-tight">Admin panel</h1>
      <p className="max-w-xl text-muted-foreground">
        Signed in as {user?.name || user?.email}. Cities, routes, and trips
        management lands in Phase 3.
      </p>
    </main>
  )
}
