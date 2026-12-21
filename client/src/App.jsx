import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppNav } from '@/components/AppNav'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { BookingsPage } from '@/pages/admin/BookingsPage'
import { CitiesPage } from '@/pages/admin/CitiesPage'
import { DashboardPage } from '@/pages/admin/DashboardPage'
import { IssueTicketPage } from '@/pages/admin/IssueTicketPage'
import { RoutesPage } from '@/pages/admin/RoutesPage'
import { TripsPage } from '@/pages/admin/TripsPage'

function AppShell() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <div className="min-h-svh bg-background text-foreground">
      {isAdmin ? null : <AppNav />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="bookings/issue" element={<IssueTicketPage />} />
          <Route path="routes" element={<RoutesPage />} />
          <Route path="trips" element={<TripsPage />} />
          <Route path="cities" element={<CitiesPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

export default App
