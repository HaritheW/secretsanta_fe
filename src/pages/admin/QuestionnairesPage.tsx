import { useEffect, useState } from 'react'
import { CustomScrollArea } from '@/components/CustomScrollArea'
import {
  Alert,
  Badge,
  EmptyState,
  LoadingScreen,
  PageHeader,
  Panel,
  StatCard,
} from '@/components/ui'
import * as adminService from '@/services/adminService'
import { getErrorMessage } from '@/services/api'
import { formatDate } from '@/utils/format'
import {
  DISPLAY_KEYS,
  FIELD_LABELS,
  formatResponseValue,
  hasResponseValue,
} from '@/utils/questionnaireCopy'
import type { QuestionnaireListItem } from '@/types'
import type { QuestionnaireResponses } from '@/services/employeeService'

export function QuestionnairesPage() {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [items, setItems] = useState<QuestionnaireListItem[]>([])
  const [stats, setStats] = useState({
    totalEmployees: 0,
    activeEmployees: 0,
    completed: 0,
    incomplete: 0,
  })
  const [selected, setSelected] = useState<QuestionnaireListItem | null>(null)

  useEffect(() => {
    ;(async () => {
      try {
        const data = await adminService.getQuestionnaires()
        setItems(data.items)
        setStats(data.stats)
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
        title="Questionnaires"
        subtitle="Track completion and review employee gift preference responses."
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Active employees" value={stats.activeEmployees} />
        <StatCard label="Completed" value={stats.completed} />
        <StatCard label="Incomplete" value={stats.incomplete} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <Panel>
          <h2 className="font-display text-2xl text-cream">Completion</h2>

          {items.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No employees" body="Add employees first." />
            </div>

          ) : (
            <ul className="mt-4 divide-y divide-white/5">
              {items.map((item) => (
                <li key={item.user.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-cream">{item.user.name}</p>

                    <p className="text-xs text-mist">@{item.user.username}</p>

                  </div>

                  <div className="flex items-center gap-2">
                    <Badge tone={item.questionnaire?.isComplete ? 'success' : 'warn'}>
                      {item.questionnaire?.isComplete ? 'Complete' : 'Pending'}
                    </Badge>

                    <button
                      type="button"
                      className="text-sm text-gold-soft underline-offset-4 hover:underline"
                      onClick={() => setSelected(item)}
                    >
                      View
                    </button>

                  </div>

                </li>

              ))}
            </ul>

          )}
        </Panel>

        <Panel>
          <h2 className="font-display text-2xl text-cream">Response detail</h2>

          {!selected ? (
            <p className="mt-4 text-sm text-mist">Select an employee to inspect their answers.</p>

          ) : !selected.questionnaire ? (
            <p className="mt-4 text-sm text-mist">{selected.user.name} has not started yet.</p>

          ) : (
            <div className="mt-4 space-y-3">
              <p className="text-sm text-mist">
                {selected.user.name}
                {selected.questionnaire.completedAt
                  ? ` · completed ${formatDate(selected.questionnaire.completedAt, true)}`
                  : ''}
              </p>

              <CustomScrollArea className="max-h-[28rem] overflow-hidden rounded-xl border border-white/5">
                <div className="space-y-2 p-3 text-sm">
                  {DISPLAY_KEYS.map((key) => {
                    const responses = (selected.questionnaire?.responses ||
                      {}) as QuestionnaireResponses
                    const value = responses[key]
                    if (!hasResponseValue(value)) return null
                    if (key === 'styleThemeOther' && responses.styleTheme !== 'other') {
                      return null
                    }
                    return (
                      <div key={key} className="border-b border-white/5 pb-2">
                        <p className="text-xs uppercase tracking-wider text-mist">
                          {FIELD_LABELS[key]}
                        </p>
                        <p className="mt-1 text-cream">{formatResponseValue(key, value)}</p>
                      </div>
                    )
                  })}
                </div>

              </CustomScrollArea>

            </div>

          )}
        </Panel>

      </div>

    </div>

  )
}
