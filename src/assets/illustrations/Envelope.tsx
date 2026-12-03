import { motion, useReducedMotion } from 'motion/react'

export function Envelope({
  open = false,
  className = '',
}: {
  open?: boolean
  className?: string
}) {
  const reduce = useReducedMotion()

  return (
    <svg viewBox="0 0 220 150" className={className} fill="none" aria-hidden>
      <rect x="20" y="40" width="180" height="100" rx="8" fill="#123d2f" />
      <rect x="20" y="40" width="180" height="100" rx="8" fill="url(#envBody)" />
      <rect
        x="20"
        y="40"
        width="180"
        height="100"
        rx="8"
        stroke="#c9a227"
        strokeOpacity="0.35"
      />

      <motion.rect
        x="48"
        y="28"
        width="124"
        height="80"
        rx="4"
        fill="#f3ebe0"
        animate={reduce ? undefined : { y: open ? 8 : 28 }}
        transition={{ type: 'spring', stiffness: 90, damping: 16 }}
      />
      <motion.g
        animate={reduce ? undefined : { opacity: open ? 1 : 0 }}
        transition={{ delay: open ? 0.15 : 0 }}
      >
        <line x1="64" y1="40" x2="156" y2="40" stroke="#0f3d2e" strokeOpacity="0.2" />
        <line x1="64" y1="52" x2="148" y2="52" stroke="#0f3d2e" strokeOpacity="0.18" />
        <line x1="64" y1="64" x2="140" y2="64" stroke="#0f3d2e" strokeOpacity="0.16" />
      </motion.g>

      <motion.path
        d="M20 40 L110 100 L200 40"
        fill="#1a5c42"
        stroke="#c9a227"
        strokeOpacity="0.3"
        style={{ originX: '110px', originY: '40px' }}
        animate={
          reduce
            ? { rotateX: 0 }
            : { rotate: open ? -168 : 0, opacity: open ? 0.15 : 1 }
        }
        transition={{ type: 'spring', stiffness: 80, damping: 14 }}
      />
      <path d="M20 40 L110 100 L200 40 L200 140 L20 140 Z" fill="url(#envFront)" opacity="0.92" />
      <path d="M20 40 L110 100 L200 40" stroke="#c9a227" strokeOpacity="0.25" />

      <defs>
        <linearGradient id="envBody" x1="20" y1="40" x2="200" y2="140">
          <stop stopColor="#1a5c42" />
          <stop offset="1" stopColor="#0a2a1f" />
        </linearGradient>

        <linearGradient id="envFront" x1="20" y1="40" x2="200" y2="140">
          <stop stopColor="#0f3d2e" />
          <stop offset="1" stopColor="#071510" />
        </linearGradient>

      </defs>

    </svg>

  )
}
