import { useEffect, useState } from 'react'
import { CheckCircle2, Loader2 } from 'lucide-react'
import { CustomScrollArea } from '@/components/CustomScrollArea'
import {
  Alert,
  Badge,
  Button,
  EmptyState,
  Field,
  LoadingScreen,
  PageHeader,
  Panel,
  Select,
} from '@/components/ui'
import * as adminService from '@/services/adminService'
import { getErrorDetails, getErrorMessage } from '@/services/api'
import type { AssignmentRow, EventConfig } from '@/types'

export function AssignmentsPage() {
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [event, setEvent] = useState<EventConfig | null>(null)
  const [assignments, setAssignments] = useState<AssignmentRow[]>([])
  const [giverId, setGiverId] = useState('')
  const [recipientId, setRecipientId] = useState('')
  const [force, setForce] = useState(false)
  const [confirmRevealed, setConfirmRevealed] = useState(false)

  const load = async () => {
    const data = await adminService.getAssignments()
    setEvent(data.event)
    setAssignments(data.assignments)
  }

  useEffect(() => {
    ;(async () => {
      try {
        await load()
      } catch (err) {
        setError(getErrorMessage(err))
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const onGenerate = async () => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const data = await adminService.generateAssignments({ force })
      setEvent(data.event)
      setAssignments(data.assignments)
      setNotice(`Generated ${data.assignments.length} assignments`)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const onConfirm = async () => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const updated = await adminService.confirmAssignments()
      setEvent(updated)
      setNotice('Confirmed. Assignments are locked in. You can enable reveal on the Event page.')
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const onOverride = async (previewOnly = false) => {
    if (!giverId || !recipientId) {
      setError('Select both giver and recipient')
      return
    }
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const result = (await adminService.overrideAssignment({
        giverId,
        recipientId,
        previewOnly,
        confirmRevealedChange: confirmRevealed,
      })) as {
        preview?: boolean
        strategy?: string
        unchanged?: boolean
        assignments?: AssignmentRow[]
        revealedAffected?: string[]
      }

      if (previewOnly) {
        setNotice(
          `Preview OK (${result.strategy}). Affected revealed: ${
            result.revealedAffected?.length || 0
          }. Confirm to apply.`
        )
        return
      }

      if (result.assignments) setAssignments(result.assignments)
      await load()
      setNotice(
        result.unchanged
          ? 'No change needed'
          : `Override applied (${result.strategy}). Confirmation and reveal were cleared. Re-confirm before employees can see anything.`
      )
    } catch (err) {
      const details = getErrorDetails(err) as { code?: string } | undefined
      if (details?.code === 'REVEALED_ASSIGNMENT_CHANGE') {
        setError(
          `${getErrorMessage(err)} Check “confirm revealed change” and try again.`
        )
      } else {
        setError(getErrorMessage(err))
      }
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <LoadingScreen />

  return (
    <div>
      <PageHeader
        title="Assignments"
        subtitle="Generate a full matching, override pairs carefully, then confirm before reveal."
        actions={
          event ? (
            <div className="flex flex-wrap gap-2">
              <Badge
                tone={
                  event.assignmentsConfirmed
                    ? 'success'
                    : event.assignmentsGenerated
                      ? 'warn'
                      : 'neutral'
                }
              >
                {event.assignmentsConfirmed
                  ? 'Confirmed'
                  : event.assignmentsGenerated
                    ? 'Generated, not confirmed'
                    : 'Not generated'}
              </Badge>

              <Badge tone={event.revealActive ? 'success' : 'danger'}>
                {event.revealActive ? 'Reveal active' : 'Reveal locked'}
              </Badge>

            </div>

          ) : null
        }
      />

      {error ? <div className="mb-4"><Alert tone="error">{error}</Alert></div> : null}
      {notice ? <div className="mb-4"><Alert tone="success">{notice}</Alert></div> : null}

      <div className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <Panel>
          <h2 className="font-display text-2xl text-cream">Giver → recipient</h2>

          {assignments.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No assignments yet"
                body="Generate a complete draw when exclusions look healthy."
              />
            </div>

          ) : (
            <CustomScrollArea axis="x" className="mt-4">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wider text-mist">
                  <tr>
                    <th className="pb-2 pr-3">Giver</th>

                    <th className="pb-2 pr-3">Recipient</th>

                    <th className="pb-2">Reveal</th>

                  </tr>

                </thead>

                <tbody>
                  {assignments.map((row) => (
                    <tr key={row.id} className="border-t border-white/5">
                      <td className="py-3 pr-3 text-cream">{row.giver?.name || '—'}</td>

                      <td className="py-3 pr-3 text-gold-soft">{row.recipient?.name || '—'}</td>

                      <td className="py-3">
                        <Badge tone={row.isRevealed ? 'success' : 'neutral'}>
                          {row.isRevealed ? 'Revealed' : 'Hidden'}
                        </Badge>

                      </td>

                    </tr>

                  ))}
                </tbody>

              </table>

            </CustomScrollArea>

          )}
        </Panel>

        <div className="space-y-6">
          <Panel>
            <h2 className="font-display text-2xl text-cream">Generate</h2>

            <p className="mt-2 text-sm text-mist">
              Run a full random matching for all active employees. You can rematch freely
              until you confirm.
            </p>

            <div className="mt-6 flex flex-col items-center gap-4">
              <button
                type="button"
                disabled={busy}
                onClick={onGenerate}
                aria-label="Match assignment generation"
                className="group relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-holly via-holly-bright to-[#7a1422] text-cream shadow-[0_0_0_6px_rgba(201,162,39,0.12),0_12px_36px_rgba(155,27,46,0.45)] transition hover:scale-[1.04] hover:shadow-[0_0_0_8px_rgba(201,162,39,0.2),0_16px_40px_rgba(155,27,46,0.55)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
              >
                <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-gold/35" />
                <span className="pointer-events-none absolute -inset-2 rounded-full border border-gold/15" />
                {busy ? (
                  <Loader2 className="animate-spin text-gold-soft" size={34} />
                ) : (
                  <span className="text-sm font-semibold uppercase tracking-[0.18em]">
                    Match
                  </span>

                )}
              </button>

              <p className="text-center text-xs text-mist">Generate assignments</p>

            </div>

            <div className="mt-5 text-sm text-mist">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={force} onChange={(e) => setForce(e.target.checked)} />
                Force regenerate (required after confirm)
              </label>

            </div>

            {event?.assignmentsConfirmed ? (
              <div className="mt-4 flex items-center gap-3 rounded-xl border border-pine/40 bg-pine/20 px-4 py-3 text-sm text-cream">
                <CheckCircle2 className="shrink-0 text-gold-soft" size={20} />
                <div>
                  <p className="font-medium">Assignments confirmed</p>

                  <p className="mt-0.5 text-xs text-mist">
                    Matching is locked. Enable reveal from the Event page when ready.
                  </p>

                </div>

              </div>

            ) : (
              <Button
                className="mt-4 w-full"
                variant="gold"
                loading={busy}
                disabled={!event?.assignmentsGenerated || assignments.length === 0}
                onClick={onConfirm}
              >
                Confirm assignments
              </Button>

            )}
          </Panel>

          <Panel>
            <h2 className="font-display text-2xl text-cream">Manual override</h2>

            <div className="mt-4 space-y-3">
              <Field label="Giver">
                <Select value={giverId} onChange={(e) => setGiverId(e.target.value)}>
                  <option value="">Select giver</option>

                  {assignments.map((a) => (
                    <option key={a.id} value={a.giver?.id || ''}>
                      {a.giver?.name}
                    </option>

                  ))}
                </Select>

              </Field>

              <Field label="New recipient">
                <Select value={recipientId} onChange={(e) => setRecipientId(e.target.value)}>
                  <option value="">Select recipient</option>

                  {assignments.map((a) => (
                    <option key={`r-${a.id}`} value={a.recipient?.id || ''}>
                      {a.recipient?.name}
                    </option>

                  ))}
                </Select>

              </Field>

              <label className="flex items-center gap-2 text-sm text-mist">
                <input
                  type="checkbox"
                  checked={confirmRevealed}
                  onChange={(e) => setConfirmRevealed(e.target.checked)}
                />
                Confirm change even if already revealed
              </label>

              <div className="flex flex-wrap gap-2">
                <Button variant="ghost" loading={busy} onClick={() => onOverride(true)}>
                  Preview
                </Button>

                <Button loading={busy} onClick={() => onOverride(false)}>
                  Apply override
                </Button>

              </div>

            </div>

          </Panel>

        </div>

      </div>

    </div>

  )
}
