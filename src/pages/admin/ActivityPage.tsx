import { useEffect, useState } from 'react'
import { Alert, EmptyState, LoadingScreen, PageHeader, Panel } from '@/components/ui'
import * as adminService from '@/services/adminService'
import { getErrorMessage } from '@/services/api'
import { formatDate } from '@/utils/format'
import type { ActivityLog } from '@/types'

export function ActivityPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [logs, setLogs] = useState<ActivityLog[]>([])

  useEffect(() => {
    ;(async () => {
      try {
        setLogs(await adminService.getActivityLogs(100))
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  if (loading) return <LoadingScreen />
  if (error) return <Alert tone="error">{error}</Alert>

  return (
    <div>
      <PageHeader
        title="Activity logs"
        subtitle="Administrative actions across employees, assignments, and draw controls."
      />
      <Panel>
        {logs.length === 0 ? (
          <EmptyState title="No activity yet" body="Actions will appear here as you manage the event." />
        ) : (
          <ul className="space-y-3">
            {logs.map((log) => (
              <li key={log.id} className="rounded-xl border border-white/5 bg-night/25 px-4 py-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-gold-soft">{log.action}</p>

                    <p className="mt-1 text-cream">{log.description}</p>

                  </div>

                  <p className="text-xs text-mist">{formatDate(log.createdAt, true)}</p>

                </div>

                <p className="mt-2 text-xs text-mist">
                  by {log.admin?.name || 'Admin'} (@{log.admin?.username || '—'})
                </p>

              </li>

            ))}
          </ul>

        )}
      </Panel>

    </div>

  )
}
