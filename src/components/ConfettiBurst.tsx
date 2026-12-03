import { useEffect, useMemo, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const COLORS = ['#c9a227', '#e0c56a', '#c4283d', '#9b1b2e', '#f3ebe0', '#1a5c42']

export function ConfettiBurst({ active }: { active: boolean }) {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(false)

  const pieces = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: 10 + Math.random() * 80,
        delay: Math.random() * 0.25,
        duration: 1.1 + Math.random() * 0.8,
        color: COLORS[i % COLORS.length],
        rotate: Math.random() * 180,
        size: 5 + Math.random() * 7,
      })),
    []
  )

  useEffect(() => {
    if (!active || reduce) return
    setShow(true)
    const t = window.setTimeout(() => setShow(false), 2200)
    return () => window.clearTimeout(t)
  }, [active, reduce])

  if (!show || reduce) return null

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {pieces.map((p) => (
        <motion.span
          key={p.id}
          className="absolute top-[35%] rounded-[1px]"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.45,
            background: p.color,
          }}
          initial={{ y: 0, opacity: 1, rotate: 0 }}
          animate={{
            y: 220 + Math.random() * 120,
            opacity: 0,
            rotate: p.rotate,
            x: (Math.random() - 0.5) * 120,
          }}
          transition={{ duration: p.duration, delay: p.delay, ease: 'easeOut' }}
        />
      ))}
    </div>

  )
}
