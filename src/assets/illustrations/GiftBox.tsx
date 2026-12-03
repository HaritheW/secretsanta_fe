import { motion, useReducedMotion } from 'motion/react'

export function GiftBox({
  open = false,
  className = '',
}: {
  open?: boolean
  className?: string
}) {
  const reduce = useReducedMotion()

  return (
    <svg
      viewBox="0 0 200 180"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <ellipse cx="100" cy="168" rx="54" ry="8" fill="#04110c" opacity="0.45" />

      <rect x="46" y="78" width="108" height="78" rx="6" fill="#7a1422" />
      <rect x="46" y="78" width="108" height="78" rx="6" fill="url(#giftBody)" />
      <rect x="94" y="78" width="12" height="78" fill="#c9a227" />
      <rect x="46" y="108" width="108" height="10" fill="#c9a227" opacity="0.9" />

      <motion.g
        style={{ transformOrigin: '100px 78px' }}
        animate={
          reduce
            ? { y: open ? -18 : 0, rotate: 0 }
            : { y: open ? -28 : 0, rotate: open ? -18 : 0 }
        }
        transition={{ type: 'spring', stiffness: 120, damping: 14 }}
      >
        <rect x="40" y="58" width="120" height="28" rx="5" fill="#9b1b2e" />
        <rect x="40" y="58" width="120" height="28" rx="5" fill="url(#giftLid)" />
        <rect x="94" y="58" width="12" height="28" fill="#e0c56a" />

        <path
          d="M100 58 C86 42, 68 48, 78 58 C90 52, 96 56, 100 58 Z"
          fill="#e0c56a"
        />
        <path
          d="M100 58 C114 42, 132 48, 122 58 C110 52, 104 56, 100 58 Z"
          fill="#c9a227"
        />
        <circle cx="100" cy="58" r="5" fill="#f3ebe0" />
      </motion.g>

      <defs>
        <linearGradient id="giftBody" x1="46" y1="78" x2="154" y2="156">
          <stop stopColor="#c4283d" />
          <stop offset="1" stopColor="#6e101c" />
        </linearGradient>

        <linearGradient id="giftLid" x1="40" y1="58" x2="160" y2="86">
          <stop stopColor="#d4344a" />
          <stop offset="1" stopColor="#8a1728" />
        </linearGradient>

      </defs>

    </svg>

  )
}
