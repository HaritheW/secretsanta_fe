import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { Snowfall } from '@/components/Snowfall'
import { Alert, Button, Field, Panel, PasswordInput } from '@/components/ui'
import { useAuthStore } from '@/store/authStore'

interface FormValues {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export function ChangePasswordPage() {
  const navigate = useNavigate()
  const { user, changePassword, loading, error, clearError } = useAuthStore()
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>()

  if (!user) return <Navigate to="/login" replace />
  if (!user.mustChangePassword) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin' : '/app'}
        replace
      />
    )
  }

  const onSubmit = handleSubmit(async (values) => {
    clearError()
    const next = await changePassword(values.currentPassword, values.newPassword)
    navigate(next.role === 'admin' ? '/admin' : '/app')
  })

  return (
    <div className="relative flex min-h-full items-center justify-center bg-[radial-gradient(ellipse_at_top,#123d2f,#071510)] px-4 py-10">
      <Snowfall density={40} />
      <Panel className="relative z-10 w-full max-w-md">
        <h1 className="font-display text-3xl text-cream">Set a new password</h1>

        <p className="mt-2 text-sm text-mist">
          Your temporary password must be changed before continuing.
        </p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <Field label="Current password" error={errors.currentPassword?.message}>
            <PasswordInput
              autoComplete="current-password"
              {...register('currentPassword', { required: 'Required' })}
            />
          </Field>

          <Field label="New password" error={errors.newPassword?.message}>
            <PasswordInput
              autoComplete="new-password"
              {...register('newPassword', {
                required: 'Required',
                minLength: { value: 8, message: 'At least 8 characters' },
                pattern: {
                  value: /^(?=.*[A-Za-z])(?=.*\d).+$/,
                  message: 'Include a letter and a number',
                },
              })}
            />
          </Field>

          <Field label="Confirm password" error={errors.confirmPassword?.message}>
            <PasswordInput
              autoComplete="new-password"
              {...register('confirmPassword', {
                required: 'Required',
                validate: (value) =>
                  value === watch('newPassword') || 'Passwords do not match',
              })}
            />
          </Field>

          {error ? <Alert tone="error">{error}</Alert> : null}

          <Button type="submit" className="w-full" loading={loading}>
            Update password
          </Button>

        </form>

      </Panel>

    </div>

  )
}
