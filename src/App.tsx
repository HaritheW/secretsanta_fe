import { useEffect } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { EmployeeGate } from '@/components/EmployeeGate'
import { CustomScrollArea } from '@/components/CustomScrollArea'
import { AdminLayout } from '@/layouts/AdminLayout'
import { EmployeeLayout } from '@/layouts/EmployeeLayout'
import { LoginPage } from '@/pages/auth/LoginPage'
import { ChangePasswordPage } from '@/pages/auth/ChangePasswordPage'
import { DashboardPage } from '@/pages/admin/DashboardPage'
import { EmployeesPage } from '@/pages/admin/EmployeesPage'
import { EventPage } from '@/pages/admin/EventPage'
import { AssignmentsPage } from '@/pages/admin/AssignmentsPage'
import { QuestionnairesPage } from '@/pages/admin/QuestionnairesPage'
import { ActivityPage } from '@/pages/admin/ActivityPage'
import { QuestionnairePage } from '@/pages/employee/QuestionnairePage'
import { EmployeeExperiencePage } from '@/pages/employee/EmployeeExperiencePage'
import { LoadingScreen } from '@/components/ui'
import { useAuthStore } from '@/store/authStore'

function AppRoutes() {
  const location = useLocation()
  const lockScroll = location.pathname.startsWith('/app')

  return (
    <CustomScrollArea
      className="h-full"
      contentClassName={lockScroll ? 'h-full' : 'min-h-full'}
      locked={lockScroll}
    >
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/change-password" element={<ChangePasswordPage />} />

        <Route element={<ProtectedRoute roles={['admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="event" element={<EventPage />} />
            <Route path="assignments" element={<AssignmentsPage />} />
            <Route path="questionnaires" element={<QuestionnairesPage />} />
            <Route path="activity" element={<ActivityPage />} />
          </Route>

        </Route>

        <Route element={<ProtectedRoute roles={['employee']} />}>
          <Route path="/app" element={<EmployeeLayout />}>
            <Route element={<EmployeeGate />}>
              <Route index element={<EmployeeExperiencePage />} />
              <Route path="letter" element={<QuestionnairePage />} />
            </Route>

          </Route>

        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

    </CustomScrollArea>

  )
}

export default function App() {
  const initialize = useAuthStore((s) => s.initialize)
  const initialized = useAuthStore((s) => s.initialized)

  useEffect(() => {
    void initialize()
  }, [initialize])

  if (!initialized) {
    return <LoadingScreen label="Warming up the fireplace…" />
  }

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>

  )
}
