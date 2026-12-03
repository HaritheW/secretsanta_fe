import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import type { UserRole } from '@/types'
import { LoadingScreen } from './ui'

export function ProtectedRoute({ roles }: { roles?: UserRole[] }) {
  const { user, initialized, loading } = useAuthStore()
  const location = useLocation()

  if (!initialized || loading) {
    return <LoadingScreen label="Checking your session…" />
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (user.mustChangePassword && location.pathname !== '/change-password') {
    return <Navigate to="/change-password" replace />
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/app'} replace />
  }

  return <Outlet />
}
