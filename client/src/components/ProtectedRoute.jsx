import { Navigate, useLocation } from 'react-router-dom'
import { authClient } from '@/lib/auth-client'
import { returnToFromLocation } from '@/lib/auth-redirect'

export function ProtectedRoute({ children, requireAdmin = false }) {
  const location = useLocation()
  const { data: session, isPending } = authClient.useSession()

  if (isPending) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-muted-foreground">
        Checking session…
      </div>
    )
  }

  if (!session?.user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: returnToFromLocation(location) }}
      />
    )
  }

  if (requireAdmin && session.user.role !== 'admin') {
    return <Navigate to="/" replace />
  }

  return children
}
