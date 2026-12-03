import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CustomScrollArea } from '@/components/CustomScrollArea'
import {
  Alert,
  Badge,
  LoadingScreen,
  PageHeader,
  Panel,
  StatCard,
} from '@/components/ui'
import * as adminService from '@/services/adminService'
import { getErrorMessage } from '@/services/api'
import { formatDate } from '@/utils/format'
import type { ActivityLog, DashboardStats, EventConfig } from '@/types'

export function DashboardPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [event, setEvent] = useState<EventConfig | null>(null)
  const [activity, setActivity] = useState<ActivityLog[]>([])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const data = await adminService.getDashboard()
        if (!alive) return
        setStats(data.stats)
        setEvent(data.event)
        setActivity(data.recentActivity)
      } catch (err) {
        if (alive) setError(getErrorMessage(err))
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  if (loading) return <LoadingScreen />
  if (error || !stats || !event) return <Alert tone="error">{error || 'Failed to load'}</Alert>

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle={`${event.name} · manage employees, assignments, and the reveal from here.`}
        actions={
          <Badge tone={stats.revealActive ? 'success' : 'warn'}>
            Reveal {stats.revealActive ? 'active' : 'locked'}
          </Badge>

        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Employees" value={stats.totalEmployees} hint={`${stats.activeEmployees} active`} />
        <StatCard
          label="Questionnaires"
          value={`${stats.questionnairesCompleted}/${stats.activeEmployees}`}
          hint={`${stats.questionnairesIncomplete} incomplete`}
        />
        <StatCard
          label="Revealed"
          value={stats.revealProgress}
          hint={stats.assignmentsConfirmed ? 'Assignments confirmed' : 'Awaiting confirmation'}
        />
        <StatCard
          label="Draw"
          value={stats.drawEnabled ? 'Enabled' : 'Off'}
          hint={
            stats.scheduledRevealAt
              ? `Scheduled ${formatDate(stats.scheduledRevealAt, true)}`
              : 'No schedule'
          }
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="font-display text-2xl text-cream">Event pulse</h2>

          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between gap-4 border-b border-white/5 pb-2">
              <dt className="text-mist">Assignments</dt>

              <dd className="text-cream">
                {event.assignmentsGenerated
                  ? event.assignmentsConfirmed
                    ? 'Generated & confirmed'
                    : 'Generated (unconfirmed)'
                  : 'Not generated'}
              </dd>

            </div>

            <div className="flex justify-between gap-4 border-b border-white/5 pb-2">
              <dt className="text-mist">Reveal</dt>

              <dd className="text-cream">{stats.revealActive ? 'Active' : 'Locked'}</dd>

            </div>

            <div className="flex justify-between gap-4 border-b border-white/5 pb-2">
              <dt className="text-mist">Scheduled reveal</dt>

              <dd className="text-cream">{formatDate(stats.scheduledRevealAt, true)}</dd>

            </div>

          </dl>

          <div className="mt-5 flex flex-wrap gap-2 text-sm">
            <Link className="text-gold-soft underline-offset-4 hover:underline" to="/admin/employees">
              Manage employees
            </Link>

            <span className="text-mist">·</span>

            <Link className="text-gold-soft underline-offset-4 hover:underline" to="/admin/assignments">
              Assignments
            </Link>

            <span className="text-mist">·</span>

            <Link className="text-gold-soft underline-offset-4 hover:underline" to="/admin/event">
              Draw controls
            </Link>

          </div>

        </Panel>

        <Panel>
          <h2 className="font-display text-2xl text-cream">Recent activity</h2>

          <CustomScrollArea className="mt-4 max-h-80">
            <ul className="space-y-3 pr-3">
              {activity.length === 0 ? (
                <li className="text-sm text-mist">No admin activity yet.</li>

              ) : (
                activity.map((log) => (
                  <li
                    key={log.id}
                    className="rounded-xl border border-white/5 bg-night/30 px-3 py-2.5"
                  >
                    <p className="text-sm text-cream">{log.description}</p>

                    <p className="mt-1 text-xs text-mist">
                      {log.admin?.name || 'Admin'} · {formatDate(log.createdAt, true)}
                    </p>

                  </li>

                ))
              )}
            </ul>

          </CustomScrollArea>

        </Panel>

      </div>

    </div>

  )
}
