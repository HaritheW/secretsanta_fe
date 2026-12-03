import { useForm } from 'react-hook-form'
import { Navigate, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { BrandLogo } from '@/components/BrandLogo'
import { Snowfall } from '@/components/Snowfall'
import { SettledSnow } from '@/components/SettledSnow'
import { Alert, Button, Field, Input, Panel, PasswordInput } from '@/components/ui'
import { useAuthStore } from '@/store/authStore'

interface FormValues {
  username: string
  password: string
}

export function LoginPage() {
  const navigate = useNavigate()
  const { user, login, loading, error, clearError, initialized } = useAuthStore()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: { username: '', password: '' },
  })

  if (initialized && user) {
    if (user.mustChangePassword) return <Navigate to="/change-password" replace />
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin' : '/app'}
        replace
      />
    )
  }

  const onSubmit = handleSubmit(async (values) => {
    clearError()
    const nextUser = await login(values.username, values.password)
    if (nextUser.mustChangePassword) {
      navigate('/change-password')
      return
    }
    navigate(nextUser.role === 'admin' ? '/admin' : '/app')
  })

  return (
    <div className="relative flex min-h-full items-center justify-center overflow-x-hidden bg-[radial-gradient(circle_at_20%_20%,#1a5c42_0%,transparent_40%),radial-gradient(circle_at_80%_0%,#9b1b2e55_0%,transparent_35%),linear-gradient(160deg,#071510,#0a2a1f)] px-4 py-12">
      <Snowfall density={55} />
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="relative z-10 w-full max-w-md"
      >
        <Panel className="relative overflow-visible !px-6 !pt-9 !pb-7 md:!px-8 md:!pt-10 md:!pb-8">
          <SettledSnow />
          <div className="text-center">
            <BrandLogo className="mx-auto h-14 w-14 rounded-2xl" />
            <h1 className="mt-5 font-display text-4xl leading-none text-cream text-glow-gold">
              Secret Santa
            </h1>

            <p className="mx-auto mt-3 max-w-[18rem] text-sm leading-relaxed text-mist">
              Where winter keeps the names, and the forest keeps the secret.
            </p>

          </div>

          <form className="mt-8 space-y-5" onSubmit={onSubmit}>
            <Field label="Username" error={errors.username?.message}>
              <Input
                autoComplete="username"
                {...register('username', { required: 'Username is required' })}
              />
            </Field>

            <Field label="Password" error={errors.password?.message}>
              <PasswordInput
                autoComplete="current-password"
                {...register('password', { required: 'Password is required' })}
              />
            </Field>

            {error ? <Alert tone="error">{error}</Alert> : null}

            <div className="pt-1">
              <Button type="submit" className="w-full" loading={loading}>
                Sign in
              </Button>

            </div>

          </form>

        </Panel>

      </motion.div>

    </div>

  )
}
