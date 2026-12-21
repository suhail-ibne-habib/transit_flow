import { useState } from 'react'
import { BusFrontIcon, MenuIcon, XIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CustomerAuthActions } from '@/components/customer/CustomerAuthActions'
import { CustomerNavLinks } from '@/components/customer/CustomerNavLinks'
import { Button } from '@/components/ui/button'
import { authClient } from '@/lib/auth-client'

export function AppNav() {
  const { data: session, isPending } = authClient.useSession()
  const user = session?.user
  const [mobileOpen, setMobileOpen] = useState(false)

  async function handleLogout() {
    await authClient.signOut()
    setMobileOpen(false)
  }

  function closeMobile() {
    setMobileOpen(false)
  }

  const showMyTrips = Boolean(user)
  const showAdmin = user?.role === 'admin'

  return (
    <div className="sticky top-0 z-30 print:hidden">
      {/* Utility bar — auth cluster (matches design refs) */}
      <div className="bg-foreground text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <p className="text-xs text-primary-foreground/75">
            Intercity seats · confirm on book
          </p>
          <CustomerAuthActions
            user={user}
            isPending={isPending}
            onLogout={handleLogout}
            variant="utility"
          />
        </div>
      </div>

      {/* Main white header */}
      <header className="border-b border-border/40 bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link to="/" className="inline-flex items-center gap-2" onClick={closeMobile}>
            <span className="flex size-9 items-center justify-center rounded-md bg-primary-container text-on-primary-container">
              <BusFrontIcon className="size-5" aria-hidden />
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight text-foreground">
              TransitFlow
            </span>
          </Link>

          <CustomerNavLinks
            showMyTrips={showMyTrips}
            showAdmin={showAdmin}
            className="hidden lg:flex"
          />

          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </Button>
        </div>

        {mobileOpen ? (
          <div className="border-t border-border/40 px-4 py-3 lg:hidden sm:px-6">
            <CustomerNavLinks
              showMyTrips={showMyTrips}
              showAdmin={showAdmin}
              className="flex-col items-start gap-3"
              onNavigate={closeMobile}
            />
          </div>
        ) : null}
      </header>
    </div>
  )
}
