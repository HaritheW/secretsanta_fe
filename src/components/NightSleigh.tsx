import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { onCeremonyPerfMode } from '@/utils/ceremonyPerf'

const FLIGHT_SEC = 24
const GAP_MS = 5000

export function NightSleigh() {
  const reduce = useReducedMotion()
  const [active, setActive] = useState(false)
  const [flight, setFlight] = useState<{
    id: number
    lane: number
    goingRight: boolean
  } | null>(null)
  const gapTimer = useRef(0)
  const startTimer = useRef(0)
  const flightId = useRef(0)
  const goingRightRef = useRef(true)
  const doneForFlight = useRef(0)
  const pausedRef = useRef(false)

  const launch = useCallback(() => {
    if (pausedRef.current) return
    goingRightRef.current = !goingRightRef.current
    flightId.current += 1
    doneForFlight.current = 0
    setFlight({
      id: flightId.current,

      lane: 7 + Math.random() * 7,
      goingRight: goingRightRef.current,
    })
    setActive(true)
  }, [])

  const onFlightDone = useCallback(() => {

    if (doneForFlight.current === flightId.current) return
    doneForFlight.current = flightId.current
    setActive(false)
    setFlight(null)
    window.clearTimeout(gapTimer.current)
    if (pausedRef.current) return
    gapTimer.current = window.setTimeout(() => {
      launch()
    }, GAP_MS)
  }, [launch])

  useEffect(() => {
    if (reduce) return
    startTimer.current = window.setTimeout(() => {
      launch()
    }, 8000 + Math.random() * 6000)
    const stopPerfListen = onCeremonyPerfMode((activePause) => {
      pausedRef.current = activePause
      if (activePause) {
        window.clearTimeout(gapTimer.current)
        window.clearTimeout(startTimer.current)
        setActive(false)
        setFlight(null)
      } else {
        gapTimer.current = window.setTimeout(() => launch(), 1200)
      }
    })
    return () => {
      window.clearTimeout(startTimer.current)
      window.clearTimeout(gapTimer.current)
      stopPerfListen()
    }
  }, [reduce, launch])

  if (reduce) return null

  const goingRight = flight?.goingRight ?? true
  const startX = goingRight ? '-24vw' : '124vw'
  const endX = goingRight ? '124vw' : '-24vw'

  const waveY = goingRight
    ? [0, -22, 10, -18, 8, -6, 0]
    : [0, -20, 9, -16, 7, -5, 0]

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      <AnimatePresence>
        {active && flight ? (
          <motion.div
            key={flight.id}
            className="absolute will-change-transform"
            style={{ top: `${flight.lane}%` }}
            initial={{ x: startX, opacity: 0, y: 0 }}
            animate={{
              x: endX,
              opacity: [0, 1, 1, 0],
              y: waveY,
            }}
            transition={{
              x: { duration: FLIGHT_SEC, ease: 'linear' },

              opacity: { duration: FLIGHT_SEC, times: [0, 0.06, 0.94, 1], ease: 'linear' },
              y: {
                duration: FLIGHT_SEC,
                times: [0, 0.18, 0.36, 0.55, 0.72, 0.88, 1],
                ease: 'easeInOut',
              },
            }}
            onAnimationComplete={onFlightDone}
          >
            <div style={{ transform: goingRight ? 'none' : 'scaleX(-1)' }}>
              <SleighSilhouette className="h-12 w-64 md:h-14 md:w-72" />
            </div>

          </motion.div>

        ) : null}
      </AnimatePresence>

    </div>

  )
}

function SleighSilhouette({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 72" className={className} fill="#000000" aria-hidden>
      <g transform="translate(228 14) scale(0.7)">
        <Reindeer />
      </g>

      <g transform="translate(192 15) scale(0.68)">
        <Reindeer />
      </g>

      <g transform="translate(156 14) scale(0.66)">
        <Reindeer />
      </g>

      <g transform="translate(122 15) scale(0.64)">
        <Reindeer />
      </g>

      <g transform="translate(90 14) scale(0.62)">
        <Reindeer />
      </g>

      <path
        d="M92 36 C80 36, 70 36, 62 37"
        stroke="#000"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />

      <path d="
        M 6 40
        C 14 30, 34 26, 58 30
        L 64 46
        C 46 52, 20 52, 6 48
        Z
      " />
      <path
        d="M 10 48 C 24 56, 48 56, 66 48"
        stroke="#000"
        strokeWidth="2.3"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="30" cy="34" rx="11" ry="7.5" />
      <path d="M22 30 Q30 23 38 30" fill="#000" />
      <ellipse cx="44" cy="36" rx="6" ry="4.5" />
    </svg>

  )
}

function Reindeer() {
  return (
    <g>
      <path d="
        M 8 28
        C 6 22, 10 16, 18 15
        C 26 14, 34 16, 38 20
        C 42 24, 40 30, 36 32
        C 30 35, 16 35, 10 32
        C 7 31, 7 29, 8 28
        Z
      " />
      <path d="
        M 34 18
        C 38 14, 42 10, 44 8
        C 46 10, 45 16, 42 20
        C 40 22, 36 22, 34 18
        Z
      " />
      <ellipse cx="46" cy="7" rx="5.5" ry="3.8" transform="rotate(18 46 7)" />
      <ellipse cx="51.5" cy="8.5" rx="3.2" ry="2" transform="rotate(22 51.5 8.5)" />
      <path d="M43 4 L41 0 L45 3 Z" />
      <path
        d="M44 3
           C 42 -2, 38 -6, 36 -8
           M44 3
           C 46 -2, 50 -5, 53 -6
           M40 -4 C 38 -7, 36 -8, 34 -7
           M48 -3 C 50 -6, 52 -7, 54 -5"
        stroke="#000"
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M32 32 L36 42 L38 50" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M28 32 L26 40 L24 48" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M14 32 L10 40 L6 46" stroke="#000" strokeWidth="2.1" fill="none" strokeLinecap="round" />
      <path d="M18 33 L20 42 L22 49" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M8 22 C 4 18, 2 20, 3 24" stroke="#000" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>

  )
}
