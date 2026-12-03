import { useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import * as employeeService from '@/services/employeeService'
import { LoadingScreen } from './ui'

export function EmployeeGate() {
  const location = useLocation()
  const [loading, setLoading] = useState(true)
  const [complete, setComplete] = useState(false)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const data = await employeeService.getMyQuestionnaire()
        if (alive) setComplete(Boolean(data.questionnaire.isComplete))
      } catch {
        if (alive) setComplete(false)
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [location.pathname])

  if (loading) return <LoadingScreen label="Preparing your evening…" />

  const onLetter = location.pathname.startsWith('/app/letter')

  if (!complete && !onLetter) {
    return <Navigate to="/app/letter" replace />
  }

  return <Outlet />
}
