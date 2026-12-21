import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AppNav } from '@/components/AppNav'
import { GlobalFetchingBar } from '@/components/GlobalFetchingBar'
import { AdminLayout } from '@/components/admin/AdminLayout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { BookPage } from '@/pages/BookPage'
import { BookTripPage } from '@/pages/BookTripPage'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { MyTripsPage } from '@/pages/MyTripsPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { TicketPage } from '@/pages/TicketPage'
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
    <div className="relative min-h-svh bg-background text-foreground">
      {/* App-wide: customer + admin React Query fetches */}
      <GlobalFetchingBar />
      {isAdmin ? null : <AppNav />}
      <Routes>
        {/* Public customer */}
        <Route path="/" element={<HomePage />} />
        <Route path="/book" element={<BookPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected customer — seats, My Trips, owner ticket */}
        <Route
          path="/book/:tripId"
          element={
            <ProtectedRoute>
              <BookTripPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-trips"
          element={
            <ProtectedRoute>
              <MyTripsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets/:idOrCode"
          element={
            <ProtectedRoute>
              <TicketPage />
            </ProtectedRoute>
          }
        />

        {/* Admin nest — own layout, no AppNav */}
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
