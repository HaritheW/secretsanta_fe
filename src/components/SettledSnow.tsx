import { useId } from 'react'

export function SettledSnow({
  className = '',
  compact = false,
}: {
  className?: string
  compact?: boolean
}) {
  const uid = useId().replace(/:/g, '')
  const fill = `snowFill-${uid}`

  return (
    <div
      className={`pointer-events-none absolute top-0 right-2 left-2 z-20 ${className}`}
      aria-hidden
      style={{

        transform: compact
          ? 'translateY(calc(-100% - 1px))'
          : 'translateY(calc(-100% + 0px))',
      }}
    >
      <svg
        className={`block w-full ${compact ? 'h-[7px]' : 'h-3.5'}`}
        viewBox="0 0 400 20"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="0%"
              stopColor="#f7faf8"
              stopOpacity={compact ? 0.72 : 0.92}
            />
            <stop
              offset="100%"
              stopColor="#d7e0da"
              stopOpacity={compact ? 0.38 : 0.55}
            />
          </linearGradient>

        </defs>

        <path
          fill={`url(#${fill})`}
          d={
            compact
              ? `
            M 0 20
            C 40 20, 70 13, 120 12
            C 180 11, 240 15, 300 12
            C 350 10, 380 15, 400 20
            Z
          `
              : `
            M 0 20
            C 18 20, 28 11, 46 10
            C 64 9, 78 14, 96 12
            C 118 9, 136 7, 158 10
            C 178 13, 196 15, 218 11
            C 242 6, 262 7, 286 11
            C 308 14, 328 12, 350 10
            C 370 8, 386 14, 400 20
            Z
          `
          }
        />
      </svg>

    </div>

  )
}
