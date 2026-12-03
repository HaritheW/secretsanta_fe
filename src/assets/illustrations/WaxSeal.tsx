import { motion, useReducedMotion } from 'motion/react'

export function WaxSeal({
  stamped = false,
  className = '',
}: {
  stamped?: boolean
  className?: string
}) {
  const reduce = useReducedMotion()

  return (
    <motion.svg
      viewBox="0 0 120 120"
      className={className}
      initial={reduce ? false : { scale: 0.7, opacity: 0 }}
      animate={{ scale: stamped ? 1 : 0.92, opacity: stamped ? 1 : 0.55 }}
      transition={{ type: 'spring', stiffness: 160, damping: 12 }}
      aria-hidden
    >
      <circle cx="60" cy="60" r="42" fill="#7a1422" />
      <circle cx="60" cy="60" r="36" fill="#9b1b2e" />
      <circle cx="60" cy="60" r="28" fill="none" stroke="#c9a227" strokeWidth="2" />
      <path
        d="M60 38 L64 52 L78 52 L67 60 L71 74 L60 66 L49 74 L53 60 L42 52 L56 52 Z"
        fill="#e0c56a"
      />
    </motion.svg>

  )
}
