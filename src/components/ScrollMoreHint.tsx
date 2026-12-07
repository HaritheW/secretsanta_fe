import { useLayoutEffect, useState, type RefObject } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { ChevronDown } from 'lucide-react'

export function useCanScrollMore(ref: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  const [canScrollMore, setCanScrollMore] = useState(false)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) {
      setCanScrollMore(false)
      return
    }

    const update = () => {
      const remaining = el.scrollHeight - el.scrollTop - el.clientHeight
      setCanScrollMore(el.scrollHeight > el.clientHeight + 4 && remaining > 12)
    }

    update()
    const raf = window.requestAnimationFrame(update)
    el.addEventListener('scroll', update, { passive: true })
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null
    ro?.observe(el)
    if (el.firstElementChild) ro?.observe(el.firstElementChild)
    window.addEventListener('resize', update)

    return () => {
      window.cancelAnimationFrame(raf)
      el.removeEventListener('scroll', update)
      ro?.disconnect()
      window.removeEventListener('resize', update)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- caller controls refresh via deps
  }, [ref, ...deps])

  return canScrollMore
}

export function ScrollMoreHint({
  visible,
  onClick,
}: {
  visible: boolean
  onClick?: () => void
}) {
  const reduce = useReducedMotion()

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center bg-gradient-to-t from-[#ead7b4] via-[#ead7b4]/80 to-transparent pb-1 pt-8"
      style={{ opacity: visible ? 1 : 0, transition: 'opacity 0.2s ease' }}
      aria-hidden={!visible}
    >
      <motion.button
        type="button"
        tabIndex={visible ? 0 : -1}
        aria-label={visible ? 'More text below' : undefined}
        onClick={onClick}
        className="pointer-events-auto rounded-full border border-[#8a6a3a]/30 bg-[#f7edd8]/95 p-1.5 text-[#8a6a3a] shadow-[0_4px_14px_rgba(0,0,0,0.16)]"
        initial={false}
        animate={{
          opacity: visible ? 1 : 0,
          y: visible ? 0 : 4,
          pointerEvents: visible ? 'auto' : 'none',
        }}
        transition={{ duration: 0.2 }}
      >
        <motion.span
          className="block"
          animate={visible && !reduce ? { y: [0, 3, 0] } : { y: 0 }}
          transition={
            visible && !reduce
              ? { duration: 1.35, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 0 }
          }
        >
          <ChevronDown size={18} strokeWidth={2.25} />
        </motion.span>
      </motion.button>
    </div>
  )
}
