import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  Alert,
  Badge,
  Button,
  Field,
  Input,
  LoadingScreen,
  PageHeader,
  Panel,
  PasswordInput,
  Toggle,
} from '@/components/ui'
import * as adminService from '@/services/adminService'
import { getErrorMessage } from '@/services/api'
import { formatDate, fromDatetimeLocalValue, toDatetimeLocalValue } from '@/utils/format'
import type { EventConfig } from '@/types'
import { useAuthStore } from '@/store/authStore'

interface FormValues {
  scheduledRevealAt: string
  deleteQuestionnaires: boolean
  deleteEmployees: boolean
  deleteActivityLogs: boolean
  resetConfirm: string
}

interface PasswordFormValues {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export function EventPage() {
  const changePassword = useAuthStore((s) => s.changePassword)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [event, setEvent] = useState<EventConfig | null>(null)

  const { register, reset, watch } = useForm<FormValues>()
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    watch: watchPassword,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm<PasswordFormValues>()

  const load = async () => {
    const data = await adminService.getDashboard()
    setEvent(data.event)
    reset({
      scheduledRevealAt: toDatetimeLocalValue(data.event.scheduledRevealAt),
      deleteQuestionnaires: false,
      deleteEmployees: false,
      deleteActivityLogs: false,
      resetConfirm: '',
    })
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

  const onToggleReveal = async (next: boolean) => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      if (next) {
        const updated = await adminService.enableDraw()
        setEvent(updated)
        setNotice('Reveal is now enabled. Employees can scratch their assignment.')
      } else {
        const updated = await adminService.disableDraw()
        setEvent(updated)
        setNotice('Reveal disabled and schedule cleared.')
        await load()
      }
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const onSchedule = async () => {
    const value = watch('scheduledRevealAt')
    const iso = fromDatetimeLocalValue(value)
    if (!iso) {
      setError('Pick a valid future date and time')
      return
    }
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const updated = await adminService.scheduleDraw(iso)
      setEvent(updated)
      setNotice(`Reveal scheduled for ${formatDate(updated.scheduledRevealAt, true)}`)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  const onReset = async () => {
    if (watch('resetConfirm') !== 'RESET') {
      setError('Type RESET to confirm')
      return
    }
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const updated = await adminService.resetEvent({
        deleteQuestionnaires: watch('deleteQuestionnaires'),
        deleteEmployees: watch('deleteEmployees'),
        deleteActivityLogs: watch('deleteActivityLogs'),
      })
      setEvent(updated)
      setNotice('Event reset complete')
      await load()
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <LoadingScreen />

  const revealOn = Boolean(event?.drawEnabled)
  const revealActive = Boolean(event?.revealActive)
  const confirmed = Boolean(event?.assignmentsConfirmed)

  const onChangePassword = handlePasswordSubmit(async (values) => {
    setPasswordBusy(true)
    setError(null)
    setNotice(null)
    try {
      await changePassword(values.currentPassword, values.newPassword)
      resetPasswordForm()
      setNotice('Admin password updated')
    } catch (err) {
      setError(getErrorMessage(err, 'Could not change password'))
    } finally {
      setPasswordBusy(false)
    }
  })

  return (
    <div>
      <PageHeader
        title="Event"
        subtitle="Control when assignments can be revealed, or reset the draw."
        actions={
          <div className="flex flex-wrap gap-2">
            <Badge tone={confirmed ? 'success' : 'warn'}>
              {confirmed ? 'Assignments confirmed' : 'Assignments not confirmed'}
            </Badge>

            <Badge tone={revealActive ? 'success' : 'danger'}>
              {revealActive ? 'Reveal active' : 'Reveal locked'}
            </Badge>

          </div>

        }
      />

      {error ? (
        <div className="mb-4">
          <Alert tone="error">{error}</Alert>

        </div>

      ) : null}
      {notice ? (
        <div className="mb-4">
          <Alert tone="success">{notice}</Alert>

        </div>

      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel>
          <h2 className="font-display text-2xl text-cream">Draw controls</h2>

          <div className="mt-5 rounded-xl border border-white/8 bg-night/35 p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-cream">Employee reveal</p>

                <p className="mt-1 text-xs text-mist">
                  {revealOn
                    ? 'Toggle is ON. Employees can reveal now.'
                    : revealActive
                      ? 'Toggle is OFF, but a schedule has already activated reveal.'
                      : 'Toggle is OFF. Employees cannot reveal yet.'}
                </p>

              </div>

              <Toggle
                checked={revealOn}
                busy={busy}
                disabled={!confirmed && !revealOn}
                labelOn="Enabled"
                labelOff="Disabled"
                onChange={onToggleReveal}
              />
            </div>

            {!confirmed ? (
              <p className="mt-3 text-xs text-gold-soft">
                Confirm assignments on the Assignments page before enabling reveal.
              </p>

            ) : null}
          </div>

          <div className="mt-5 space-y-3">
            <Field label="Schedule reveal">
              <Input type="datetime-local" {...register('scheduledRevealAt')} />
            </Field>

            {event?.scheduledRevealAt ? (
              <p className="text-xs text-mist">
                Currently scheduled: {formatDate(event.scheduledRevealAt, true)}
              </p>

            ) : (
              <p className="text-xs text-mist">No schedule set.</p>

            )}
            <Button variant="gold" loading={busy} onClick={onSchedule} disabled={!confirmed}>
              Save schedule
            </Button>

          </div>

        </Panel>

        <Panel>
          <h2 className="font-display text-2xl text-cream">Admin password</h2>

          <p className="mt-2 text-sm text-mist">
            Change the password for the signed-in admin account.
          </p>

          <form className="mt-4 space-y-3" onSubmit={onChangePassword}>
            <Field
              label="Current password"
              error={passwordErrors.currentPassword?.message}
            >
              <PasswordInput
                autoComplete="current-password"
                {...registerPassword('currentPassword', { required: 'Required' })}
              />
            </Field>

            <Field label="New password" error={passwordErrors.newPassword?.message}>
              <PasswordInput
                autoComplete="new-password"
                {...registerPassword('newPassword', {
                  required: 'Required',
                  minLength: { value: 8, message: 'At least 8 characters' },
                  pattern: {
                    value: /^(?=.*[A-Za-z])(?=.*\d).+$/,
                    message: 'Include a letter and a number',
                  },
                })}
              />
            </Field>

            <Field
              label="Confirm new password"
              error={passwordErrors.confirmPassword?.message}
            >
              <PasswordInput
                autoComplete="new-password"
                {...registerPassword('confirmPassword', {
                  required: 'Required',
                  validate: (value) =>
                    value === watchPassword('newPassword') || 'Passwords do not match',
                })}
              />
            </Field>

            <Button type="submit" loading={passwordBusy}>
              Update password
            </Button>

          </form>

        </Panel>

        <Panel className="border-holly/40">
          <h2 className="font-display text-2xl text-holly-bright">Full event reset</h2>

          <p className="mt-2 text-sm text-mist">
            Always deletes assignments and messages, and clears reveal state. Use the options below
            for a deeper wipe.
          </p>

          <div className="mt-4 space-y-2 text-sm text-mist">
            <label className="flex items-center gap-2">
              <input type="checkbox" {...register('deleteQuestionnaires')} />
              Also delete questionnaire responses
            </label>

            <label className="flex items-center gap-2">
              <input type="checkbox" {...register('deleteEmployees')} />
              Also delete employee accounts (admin is kept)
            </label>

            <label className="flex items-center gap-2">
              <input type="checkbox" {...register('deleteActivityLogs')} />
              Also delete activity logs
            </label>

          </div>

          <Field label="Type RESET to confirm">
            <Input {...register('resetConfirm')} placeholder="RESET" />
          </Field>

          <Button className="mt-3" variant="danger" loading={busy} onClick={onReset}>
            Reset event
          </Button>

        </Panel>

      </div>

    </div>

  )
}
