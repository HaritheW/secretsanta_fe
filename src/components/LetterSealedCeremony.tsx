import { useEffect } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { WaxSeal } from '@/assets/illustrations/WaxSeal'
import { setCeremonyPerfMode } from '@/utils/ceremonyPerf'

const CEREMONY_SEC = 6.6
const FADE_TAIL_SEC = 1.5
const TEXT_SEC = CEREMONY_SEC - 0.2
const FADE_START = (CEREMONY_SEC - FADE_TAIL_SEC) / CEREMONY_SEC

const SEAL_DELAY_SEC = 1.35
const SEAL_DROP_SEC = 1.2
const SEAL_LAND_AT = 0.78
const IMPACT_SEC = SEAL_DELAY_SEC + SEAL_DROP_SEC * SEAL_LAND_AT

const FLIGHT_TIMES = [0.4, 0.5, 0.64, 0.8, 1]
const FLIGHT_X = [0, 28, 78, 138, 210]
const FLIGHT_Y = [0, -36, -95, -165, -250]
const FLIGHT_SCALE = [1, 0.97, 0.84, 0.58, 0.3]

function flightAt(fraction: number) {
  let segment = FLIGHT_TIMES.length - 2
  for (let k = 0; k < FLIGHT_TIMES.length - 1; k++) {
    if (fraction <= FLIGHT_TIMES[k + 1]) {
      segment = k
      break
    }
  }
  const span = FLIGHT_TIMES[segment + 1] - FLIGHT_TIMES[segment]
  const t = Math.min(Math.max((fraction - FLIGHT_TIMES[segment]) / span, 0), 1)
  const mix = (values: number[]) => values[segment] + (values[segment + 1] - values[segment]) * t
  return { x: mix(FLIGHT_X), y: mix(FLIGHT_Y), scale: mix(FLIGHT_SCALE) }
}

const TRAIL = Array.from({ length: 16 }, (_, i) => {
  const fraction = 0.45 + (i / 15) * 0.43
  const at = flightAt(fraction)
  const jitter = ((i * 37) % 11) / 10 - 0.5
  const strength = fraction < FADE_START ? 1 : Math.max((1 - fraction) / (1 - FADE_START), 0)
  const reach = 150 + (i % 4) * 10
  const spread = jitter * 120
  return {
    x: at.x + (-0.8 * reach + 0.6 * spread) * at.scale,
    y: at.y + (0.6 * reach + 0.8 * spread) * at.scale,
    size: (i % 3 === 0 ? 6 : 4) * (0.6 + 0.4 * at.scale),
    peak: 0.95 * strength,
    delay: fraction * CEREMONY_SEC,
    drift: 14 + ((i * 53) % 9),
  }
})

const STAMP_SPARKS = Array.from({ length: 10 }, (_, i) => {
  const angle = (i / 10) * Math.PI * 2 + 0.3
  const radius = 56 + (i % 3) * 14
  return {
    x: Math.cos(angle) * radius,
    y: Math.sin(angle) * radius,
    size: i % 2 === 0 ? 5.5 : 4,
  }
})

type LetterSealedCeremonyProps = {
  onDone: () => void

  play?: boolean

  onReady?: () => void
}

export function LetterSealedCeremony({
  onDone,
  play = true,
  onReady,
}: LetterSealedCeremonyProps) {
  const reduce = useReducedMotion()
  const staged = play && !reduce

  useEffect(() => {
    let inner = 0
    const outer = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => {
        onReady?.()
      })
    })
    return () => {
      window.cancelAnimationFrame(outer)
      window.cancelAnimationFrame(inner)
    }
  }, [onReady])

  useEffect(() => {
    if (!play) return
    setCeremonyPerfMode(true)
    if (reduce) {
      const t = window.setTimeout(onDone, 1100)
      return () => {
        window.clearTimeout(t)
        setCeremonyPerfMode(false)
      }
    }
    const t = window.setTimeout(onDone, Math.round(CEREMONY_SEC * 1000) + 400)
    return () => {
      window.clearTimeout(t)
      setCeremonyPerfMode(false)
    }
  }, [onDone, reduce, play])

  return (
    <div className="relative flex w-full flex-col items-center justify-center px-4 py-10">
      <motion.p
        className="mb-2 text-[11px] uppercase tracking-[0.28em] text-gold-soft drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
        initial={{ opacity: 0, y: 8 }}
        animate={
          play
            ? { opacity: [0, 1, 1, 0], y: [8, 0, 0, -6] }
            : { opacity: 0, y: 8 }
        }
        transition={{ duration: TEXT_SEC, times: [0, 0.1, 0.78, 1], ease: 'easeInOut' }}
      >
        Into the night
      </motion.p>

      <motion.h2
        className="mb-10 font-display text-3xl text-cream drop-shadow-[0_4px_18px_rgba(0,0,0,0.8)] md:text-4xl"
        initial={{ opacity: 0, y: 10 }}
        animate={
          !play
            ? { opacity: 0, y: 10 }
            : staged
              ? {
                  opacity: [0, 0, 1, 1, 0],
                  y: [10, 10, 0, 0, -8],
                  scale: [0.94, 0.94, 1, 1, 1],
                }
              : { opacity: [0, 1, 1, 0], y: [10, 0, 0, -8] }
        }
        transition={
          staged
            ? {
                duration: TEXT_SEC,
                times: [0, 0.345, 0.41, 0.7, 1],
                ease: 'easeOut',
                delay: 0.08,
                opacity: {
                  duration: TEXT_SEC,
                  times: [0, 0.345, 0.41, 0.7, 1],
                  ease: 'linear',
                  delay: 0.08,
                },
              }
            : {
                duration: TEXT_SEC,
                times: [0, 0.12, 0.76, 1],
                ease: 'easeInOut',
                delay: 0.08,
              }
        }
      >
        Letter sealed
      </motion.h2>

      <div className="relative flex h-64 w-full max-w-sm items-center justify-center md:h-72">
        <motion.div
          className="absolute h-56 w-80 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(224,197,106,0.42)_0%,rgba(201,162,39,0.16)_42%,transparent_70%)]"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={
            play
              ? {
                  opacity: [0, 0.6, 0.6, 1, 0.7, 0.18, 0, 0],
                  scale: [0.6, 1, 1, 1.14, 1.06, 0.98, 0.9, 0.9],
                }
              : { opacity: 0, scale: 0.6 }
          }
          transition={{
            duration: CEREMONY_SEC,
            times: [0, 0.2, 0.34, 0.37, 0.43, 0.56, 0.72, 1],
            ease: 'linear',
          }}
        />

        {staged
          ? TRAIL.map((dust, i) => (
              <motion.span
                key={`trail-${i}`}
                className="pointer-events-none absolute rounded-full bg-gold-soft shadow-[0_0_8px_rgba(224,197,106,0.95)]"
                style={{ width: dust.size, height: dust.size }}
                initial={{ opacity: 0, x: dust.x, y: dust.y, scale: 0 }}
                animate={{
                  opacity: [0, dust.peak, dust.peak * 0.7, 0],
                  x: [dust.x, dust.x - 2, dust.x - 4, dust.x - 6],
                  y: [dust.y, dust.y + dust.drift * 0.25, dust.y + dust.drift * 0.6, dust.y + dust.drift],
                  scale: [0, 1, 0.8, 0.3],
                }}
                transition={{
                  delay: dust.delay,
                  duration: 1.4,
                  times: [0, 0.15, 0.55, 1],
                  ease: 'linear',
                }}
              />
            ))
          : null}

        <motion.div
          className="relative will-change-transform"
          style={{ transformOrigin: 'center center' }}
          initial={{ y: 24, scale: 0.92, opacity: 0, x: 0, rotate: 0 }}
          animate={
            !play
              ? { y: 0, scale: 1, opacity: 1, x: 0, rotate: 0 }
              : reduce
                ? { y: 0, scale: 1, opacity: 1, x: 0, rotate: 0 }
                : {
                    y: [24, 0, ...FLIGHT_Y],
                    x: [0, 0, ...FLIGHT_X],
                    scale: [0.92, 1, ...FLIGHT_SCALE],
                    rotate: [0, 0, 0, -5, 3, 15, 28],
                    opacity: [0, 1, 1, 0],
                  }
          }
          transition={
            play
              ? {
                  duration: CEREMONY_SEC,
                  times: [0, 0.12, ...FLIGHT_TIMES],
                  ease: ['easeOut', 'linear', 'easeInOut', 'linear', 'linear', 'linear'],
                  opacity: {
                    duration: CEREMONY_SEC,
                    times: [0, 0.12, FADE_START, 1],
                    ease: 'linear',
                  },
                }
              : { duration: 0 }
          }
        >
          <motion.div
            className="relative h-44 w-56 md:h-48 md:w-64"
            style={{ perspective: 900 }}
            animate={staged ? { scale: [1, 0.96, 1.015, 1] } : { scale: 1 }}
            transition={
              staged
                ? { delay: IMPACT_SEC - 0.02, duration: 0.5, times: [0, 0.25, 0.65, 1], ease: 'easeOut' }
                : { duration: 0 }
            }
          >
            <div className="absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
            <motion.div
              className="absolute inset-0 rounded-md border border-[#c4a574]/70 bg-[linear-gradient(160deg,#f7f0e6,#e8d7bc)] shadow-[0_12px_28px_rgba(0,0,0,0.4)]"
              initial={{ rotateX: 0 }}
              animate={staged ? { rotateX: [0, 0, 8] } : { rotateX: 0 }}
              transition={{ duration: 2.0, times: [0, 0.5, 1] }}
              style={{ transformOrigin: 'center bottom' }}
            >
              <div className="absolute inset-x-6 top-7 space-y-2.5 opacity-70">
                <div className="h-1 w-[38%] rounded bg-[#2c2118]/45" />
                <div className="h-1 rounded bg-[#2c2118]/38" />
                <div className="h-1 w-[86%] rounded bg-[#2c2118]/34" />
                <div className="h-1 w-[92%] rounded bg-[#2c2118]/30" />
                <div className="h-1 w-[58%] rounded bg-[#2c2118]/26" />
              </div>
            </motion.div>

            <motion.div
              className="absolute inset-x-0 top-0 h-1/2 origin-bottom overflow-hidden rounded-t-md border border-[#c4a574]/55 bg-[linear-gradient(180deg,#f3ebe0,#e0cdaa)]"
              initial={{ rotateX: play ? -178 : 0, zIndex: 2 }}
              animate={
                !play
                  ? { rotateX: 0 }
                  : reduce
                    ? { rotateX: 0 }
                    : { rotateX: [-178, -178, 0] }
              }
              transition={{ duration: 1.45, times: [0, 0.18, 1], delay: 0.75, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_80%,rgba(122,20,34,0.12),transparent_55%)]" />
            </motion.div>

            <motion.div
              className="absolute inset-y-0 left-0 w-1/2 origin-right rounded-l-md border border-[#c4a574]/45 bg-[linear-gradient(90deg,#d9c49a,#e8d7bc)]"
              initial={{ rotateY: play ? 105 : 0, opacity: 1 }}
              animate={!play || reduce ? { rotateY: 0 } : { rotateY: [105, 105, 0] }}
              transition={{ duration: 1.3, times: [0, 0.22, 1], delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformStyle: 'preserve-3d' }}
            />
            <motion.div
              className="absolute inset-y-0 right-0 w-1/2 origin-left rounded-r-md border border-[#c4a574]/45 bg-[linear-gradient(270deg,#d9c49a,#e8d7bc)]"
              initial={{ rotateY: play ? -105 : 0, opacity: 1 }}
              animate={!play || reduce ? { rotateY: 0 } : { rotateY: [-105, -105, 0] }}
              transition={{ duration: 1.3, times: [0, 0.22, 1], delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformStyle: 'preserve-3d' }}
            />
            </div>

            <motion.div
              className="absolute left-1/2 top-0 z-10 h-full w-[3px] -translate-x-1/2 bg-[#8a6a3a]/90"
              initial={{ scaleY: play ? 0 : 1, opacity: play ? 0 : 1 }}
              animate={{ scaleY: 1, opacity: 1 }}
              transition={play ? { delay: 1.45, duration: 0.5 } : { duration: 0 }}
            />
            <motion.div
              className="absolute left-0 top-1/2 z-10 h-[3px] w-full -translate-y-1/2 bg-[#8a6a3a]/90"
              initial={{ scaleX: play ? 0 : 1, opacity: play ? 0 : 1 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={play ? { delay: 1.6, duration: 0.5 } : { duration: 0 }}
            />

            <motion.div
              className="absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2"
              initial={{ y: play ? -90 : 0, scale: play ? 1.6 : 1, opacity: play ? 0 : 1, rotate: play ? -20 : 0 }}
              animate={
                !play
                  ? { y: 0, scale: 1, opacity: 1, rotate: 0 }
                  : reduce
                    ? { y: 0, scale: 1, opacity: 1, rotate: 0 }
                    : {
                        y: [-90, -90, 8, 0],
                        scale: [1.6, 1.6, 1.15, 1],
                        opacity: [0, 1, 1, 1],
                        rotate: [-20, -20, 6, 0],
                      }
              }
              transition={
                play
                  ? {
                      duration: SEAL_DROP_SEC,
                      delay: SEAL_DELAY_SEC,
                      times: [0, 0.45, SEAL_LAND_AT, 1],
                      ease: [0.22, 1, 0.36, 1],
                    }
                  : { duration: 0 }
              }
            >
              <WaxSeal stamped className="h-16 w-16" />
            </motion.div>

            {play ? (
              <motion.div
                className="absolute left-1/2 top-1/2 z-10 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-gold/70"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: [0.4, 1.6], opacity: [0, 0.9, 0] }}
                transition={{ delay: IMPACT_SEC - 0.04, duration: 0.75 }}
              />
            ) : null}

            {staged
              ? STAMP_SPARKS.map((spark, i) => (
                  <motion.span
                    key={i}
                    className="pointer-events-none absolute left-1/2 top-1/2 z-30 rounded-full bg-gold shadow-[0_0_7px_rgba(201,162,39,0.95)]"
                    style={{
                      width: spark.size,
                      height: spark.size,
                      marginLeft: -spark.size / 2,
                      marginTop: -spark.size / 2,
                    }}
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                    animate={{
                      opacity: [0, 1, 0],
                      x: [0, spark.x * 0.7, spark.x],
                      y: [0, spark.y * 0.7, spark.y],
                      scale: [0.4, 1, 0.2],
                    }}
                    transition={{
                      delay: IMPACT_SEC + (i % 3) * 0.02,
                      duration: 0.7,
                      times: [0, 0.35, 1],
                      ease: 'easeOut',
                      opacity: {
                        delay: IMPACT_SEC + (i % 3) * 0.02,
                        duration: 0.7,
                        times: [0, 0.2, 1],
                        ease: 'linear',
                      },
                    }}
                  />
                ))
              : null}
          </motion.div>
        </motion.div>

        {staged
          ? Array.from({ length: 9 }).map((_, i) => (
              <motion.span
                key={i}
                className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-gold-soft"
                initial={{ opacity: 0, x: 0, y: 0, scale: 0 }}
                animate={{
                  opacity: [0, 0, 1, 0],
                  x: [0, 18 + i * 16, 85 + i * 22],
                  y: [0, -8 - (i % 5) * 9, -70 - i * 16],
                  scale: [0, i % 2 === 0 ? 1.2 : 0.9, 0],
                }}
                transition={{
                  delay: CEREMONY_SEC * 0.4 + i * 0.07,
                  duration: 1.85,
                  ease: 'easeOut',
                }}
              />
            ))
          : null}
      </div>

      <motion.p
        className="mt-2 max-w-xs text-center text-sm text-cream/85 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
        initial={{ opacity: 0 }}
        animate={
          !play
            ? { opacity: 0 }
            : staged
              ? { opacity: [0, 0, 1, 1, 0] }
              : { opacity: [0, 1, 1, 0] }
        }
        transition={
          staged
            ? { duration: TEXT_SEC, times: [0, 0.4, 0.5, 0.66, 1], ease: 'linear' }
            : { duration: TEXT_SEC, times: [0, 0.18, 0.72, 1] }
        }
      >
        Wrapped, sealed, and carried into the trees…
      </motion.p>
    </div>
  )
}
