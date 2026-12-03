import {
  forwardRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type PropsWithChildren,
  type ReactNode,
} from 'react'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: ReactNode
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-4xl font-semibold tracking-wide text-cream text-glow-gold md:text-5xl">
          {title}
        </h1>

        {subtitle ? <p className="mt-2 max-w-2xl text-sm text-mist md:text-base">{subtitle}</p> : null}

      </div>

      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}

    </div>

  )
}

export function Panel({
  children,
  className = '',
  id,
}: PropsWithChildren<{ className?: string; id?: string }>) {
  return (
    <div id={id} className={`panel rounded-2xl p-5 md:p-6 ${className}`}>
      {children}
    </div>

  )
}

export function Button({
  variant = 'primary',
  loading,
  className = '',
  children,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'gold' | 'ghost' | 'danger'
  loading?: boolean
}) {
  const styles = {
    primary: 'btn-primary',
    gold: 'btn-gold',
    ghost:
      'border border-gold/30 bg-transparent text-cream hover:border-gold/60 hover:bg-white/5',
    danger: 'bg-holly text-cream hover:brightness-110',
  }[variant]

  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`}
    >
      {loading ? <Loader2 className="animate-spin" size={16} /> : null}
      {children}
    </button>

  )
}

export function Field({
  label,
  error,
  children,
}: PropsWithChildren<{ label: string; error?: string }>) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium uppercase tracking-[0.14em] text-mist">{label}</span>

      {children}
      {error ? <span className="block text-xs text-holly-bright">{error}</span> : null}

    </label>

  )
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`input-field ${props.className || ''}`} />
}

export const PasswordInput = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>
>(function PasswordInput({ className = '', ...props }, ref) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="relative">
      <input
        {...props}
        ref={ref}
        type={visible ? 'text' : 'password'}
        className={`input-field pr-11 ${className}`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-mist transition hover:text-gold-soft"
        aria-label={visible ? 'Hide password' : 'Show password'}
        tabIndex={-1}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>

    </div>

  )
})

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`input-field min-h-28 ${props.className || ''}`} />
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`input-field ${props.className || ''}`}
    />
  )
}

export function Badge({
  children,
  tone = 'neutral',
}: PropsWithChildren<{ tone?: 'neutral' | 'success' | 'warn' | 'danger' | 'gold' }>) {
  const tones = {
    neutral: 'border-mist/30 bg-white/5 text-mist',
    success: 'border-pine/50 bg-pine/20 text-cream',
    warn: 'border-gold/40 bg-gold/15 text-gold-soft',
    danger: 'border-holly/50 bg-holly/20 text-cream',
    gold: 'border-gold/50 bg-gold/20 text-gold-soft',
  }
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>

  )
}

export function Toggle({
  checked,
  onChange,
  disabled,
  labelOn = 'On',
  labelOff = 'Off',
  busy,
}: {
  checked: boolean
  onChange: (next: boolean) => void
  disabled?: boolean
  labelOn?: string
  labelOff?: string
  busy?: boolean
}) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`text-xs font-semibold uppercase tracking-[0.14em] ${
          checked ? 'text-mist' : 'text-cream'
        }`}
      >
        {labelOff}
      </span>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={`${checked ? labelOn : labelOff}`}
        disabled={disabled || busy}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-9 w-16 shrink-0 cursor-pointer items-center rounded-full border px-1 transition disabled:cursor-not-allowed disabled:opacity-60 ${
          checked ? 'border-pine/50 bg-pine/40' : 'border-white/15 bg-night/70'
        }`}
      >
        <span
          className={`h-7 w-7 rounded-full bg-gradient-to-br shadow transition-transform ${
            checked
              ? 'translate-x-7 from-gold-soft to-gold'
              : 'translate-x-0 from-cream/85 to-mist'
          }`}
        />
      </button>

      <span
        className={`text-xs font-semibold uppercase tracking-[0.14em] ${
          checked ? 'text-gold-soft' : 'text-mist'
        }`}
      >
        {busy ? '…' : labelOn}
      </span>

    </div>

  )
}

export function Alert({
  children,
  tone = 'info',
}: PropsWithChildren<{ tone?: 'info' | 'error' | 'success' | 'warn' }>) {
  const tones = {
    info: 'border-gold/25 bg-gold/10 text-cream',
    error: 'border-holly/40 bg-holly/15 text-cream',
    success: 'border-pine/40 bg-pine/20 text-cream',
    warn: 'border-gold/40 bg-gold/15 text-gold-soft',
  }
  return <div className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}>{children}</div>

}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-xl border border-dashed border-gold/25 px-6 py-10 text-center">
      <p className="font-display text-2xl text-cream">{title}</p>

      <p className="mt-2 text-sm text-mist">{body}</p>

    </div>

  )
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string
  value: string | number
  hint?: string
}) {
  return (
    <Panel className="!p-4">
      <p className="text-xs uppercase tracking-[0.16em] text-mist">{label}</p>

      <p className="mt-2 font-display text-3xl text-gold-soft">{value}</p>

      {hint ? <p className="mt-1 text-xs text-mist">{hint}</p> : null}

    </Panel>

  )
}

export function LoadingScreen({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] w-full items-center justify-center gap-3 text-mist">
      <Loader2 className="animate-spin text-gold" />
      <span>{label}</span>

    </div>

  )
}
