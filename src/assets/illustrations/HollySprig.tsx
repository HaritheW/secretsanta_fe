export function HollySprig({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} fill="none" aria-hidden>
      <path
        d="M40 12 C28 28, 18 34, 14 48 C26 44, 34 38, 40 28 C46 38, 54 44, 66 48 C62 34, 52 28, 40 12 Z"
        fill="#1a5c42"
      />
      <path
        d="M40 28 C30 40, 22 50, 20 62 C32 56, 38 48, 40 40 C42 48, 48 56, 60 62 C58 50, 50 40, 40 28 Z"
        fill="#0f3d2e"
      />
      <circle cx="36" cy="54" r="4" fill="#9b1b2e" />
      <circle cx="44" cy="58" r="4" fill="#c4283d" />
      <circle cx="40" cy="50" r="3.5" fill="#9b1b2e" />
    </svg>

  )
}
