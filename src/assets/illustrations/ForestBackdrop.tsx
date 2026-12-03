import { NightSleigh } from '@/components/NightSleigh'

export function ForestBackdrop({ className = '' }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 overflow-hidden ${className}`}
      aria-hidden
    >
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#060e18_0%,#0a1a22_28%,#0b241c_58%,#061410_82%,#040c0a_100%)]" />
      <div className="absolute inset-x-0 top-0 h-[45%] bg-[radial-gradient(ellipse_at_30%_0%,rgba(80,140,120,0.12),transparent_50%)]" />
      <div className="absolute inset-x-0 top-0 h-[40%] bg-[radial-gradient(ellipse_at_70%_10%,rgba(201,162,39,0.07),transparent_45%)]" />

      <div className="absolute top-[7%] right-[13%] h-32 w-32 md:h-40 md:w-40">
        <div className="absolute inset-[-40%] rounded-full bg-[#e0c56a]/15 blur-3xl" />
        <div className="absolute inset-[-80%] rounded-full bg-[#f3ebe0]/08 blur-[50px]" />
        <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_32%,#fff8ec,#e8dcc8_45%,#c9b89a_100%)] opacity-90" />
        <div className="absolute left-[28%] top-[38%] h-[18%] w-[22%] rounded-full bg-[#c9b89a]/45 blur-[1px]" />
        <div className="absolute left-[55%] top-[52%] h-[12%] w-[14%] rounded-full bg-[#c9b89a]/35 blur-[1px]" />
      </div>

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_14%,rgba(243,235,224,0.14)_0%,rgba(201,162,39,0.05)_20%,transparent_52%)]" />

      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMin slice">
        <g fill="#f3ebe0">
          <circle cx="90" cy="70" r="1.3" opacity="0.75" />
          <circle cx="260" cy="50" r="1.5" opacity="0.85" />
          <circle cx="450" cy="90" r="1.1" opacity="0.6" />
          <circle cx="640" cy="120" r="1.2" opacity="0.7" />
          <circle cx="920" cy="45" r="1.4" opacity="0.8" />
          <circle cx="1140" cy="60" r="1.1" opacity="0.65" />
          <circle cx="1340" cy="35" r="1.3" opacity="0.7" />
          <circle cx="180" cy="130" r="0.8" opacity="0.4" />
          <circle cx="540" cy="40" r="0.9" opacity="0.45" />
          <circle cx="820" cy="150" r="1" opacity="0.55" />
          <circle cx="1040" cy="110" r="0.8" opacity="0.4" />
          <circle cx="500" cy="190" r="0.9" opacity="0.4" />
        </g>

      </svg>

      <NightSleigh />

      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="fb-far" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#163d32" />
            <stop offset="100%" stopColor="#0a241c" />
          </linearGradient>

          <linearGradient id="fb-mid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a4f3c" />
            <stop offset="100%" stopColor="#0c2a20" />
          </linearGradient>

          <linearGradient id="fb-near" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#24704f" />
            <stop offset="40%" stopColor="#17553c" />
            <stop offset="100%" stopColor="#0a241c" />
          </linearGradient>

          <linearGradient id="fb-snow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#243f36" />
            <stop offset="40%" stopColor="#142821" />
            <stop offset="100%" stopColor="#050f0c" />
          </linearGradient>

          <filter id="fb-far-blur" x="-18%" y="-18%" width="136%" height="136%">
            <feGaussianBlur stdDeviation="4" />
          </filter>

          <filter id="fb-mid-blur" x="-12%" y="-12%" width="124%" height="124%">
            <feGaussianBlur stdDeviation="1.5" />
          </filter>

        </defs>

        <path
          d="M0 620 C160 560, 280 600, 420 540 C560 480, 700 580, 860 520 C1020 460, 1180 560, 1440 500 L1440 780 L0 780 Z"
          fill="#0b261f"
          opacity="0.5"
          filter="url(#fb-far-blur)"
        />

        <g fill="url(#fb-far)" opacity="0.8" filter="url(#fb-far-blur)">
          <Pine x={50} ground={760} s={0.72} lean={-0.02} />
          <Pine x={160} ground={760} s={0.88} lean={0.015} />
          <Pine x={280} ground={760} s={0.7} lean={-0.01} />
          <Pine x={410} ground={760} s={0.96} lean={0.02} />
          <Pine x={550} ground={760} s={0.78} lean={-0.015} />
          <Pine x={690} ground={760} s={1} lean={0.01} />
          <Pine x={840} ground={760} s={0.8} lean={-0.02} />
          <Pine x={980} ground={760} s={0.94} lean={0.015} />
          <Pine x={1120} ground={760} s={0.74} lean={-0.01} />
          <Pine x={1260} ground={760} s={0.9} lean={0.02} />
          <Pine x={1400} ground={760} s={0.72} lean={-0.015} />
        </g>

        <g fill="url(#fb-mid)" opacity="0.94" filter="url(#fb-mid-blur)">
          <Pine x={10} ground={760} s={1.12} lean={-0.02} snow="light" />
          <Pine x={170} ground={760} s={1.28} lean={0.018} snow="light" />
          <Pine x={350} ground={760} s={1.16} lean={-0.012} snow="light" />
          <Pine x={540} ground={760} s={1.4} lean={0.02} snow="light" />
          <Pine x={740} ground={760} s={1.22} lean={-0.015} snow="light" />
          <Pine x={940} ground={760} s={1.46} lean={0.01} snow="light" />
          <Pine x={1140} ground={760} s={1.26} lean={-0.018} snow="light" />
          <Pine x={1330} ground={760} s={1.32} lean={0.015} snow="light" />
          <Pine x={1490} ground={760} s={1.12} lean={-0.01} snow="light" />
        </g>

        <g fill="url(#fb-near)">
          <Pine x={-30} ground={760} s={1.55} lean={-0.02} snow="full" />
          <Pine x={160} ground={760} s={1.75} lean={0.016} snow="full" />
          <Pine x={400} ground={760} s={1.48} lean={-0.012} snow="full" />
          <Pine x={660} ground={760} s={1.9} lean={0.018} snow="full" />
          <Pine x={960} ground={760} s={1.65} lean={-0.015} snow="full" />
          <Pine x={1220} ground={760} s={1.8} lean={0.012} snow="full" />
          <Pine x={1470} ground={760} s={1.5} lean={-0.018} snow="full" />
        </g>

        <path
          d="M0 742 C140 708, 260 772, 420 738 C560 708, 700 778, 860 732 C1000 698, 1160 768, 1320 728 C1380 712, 1420 738, 1440 722 L1440 900 L0 900 Z"
          fill="url(#fb-snow)"
        />
        <path
          d="M0 755 C200 720, 400 790, 620 745 C840 700, 1040 780, 1240 740 C1340 720, 1400 745, 1440 735"
          stroke="#f3ebe0"
          strokeOpacity="0.1"
          strokeWidth="3"
          fill="none"
        />
        <ellipse cx="980" cy="755" rx="110" ry="10" fill="#f3ebe0" opacity="0.05" />
        <ellipse cx="700" cy="772" rx="130" ry="11" fill="#f3ebe0" opacity="0.035" />
      </svg>

      <div className="absolute inset-x-0 bottom-[12%] h-28 bg-[linear-gradient(180deg,transparent,rgba(180,200,190,0.07),transparent)] blur-xl" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_22%,rgba(4,12,10,0.55)_100%)]" />
      <div className="absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-[#050f0c]/85 via-[#050f0c]/35 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#040c0a]/80 to-transparent" />
    </div>

  )
}

function Pine({
  x,
  ground,
  s,
  lean = 0,
  snow = 'none',
}: {
  x: number
  ground: number
  s: number
  lean?: number
  snow?: 'none' | 'light' | 'full'
}) {
  const w = 150 * s
  const h = 300 * s
  const top = ground - h
  const trunkW = Math.max(5, w * 0.08)
  const cx = 0.5 + lean
  const mid = w * cx

  const foliage = (y: number, halfW: number, depth: number) => {
    const topY = h * y
    const botY = h * (y + depth)
    const left = w * (cx - halfW)
    const right = w * (cx + halfW)
    const span = right - left
    const dip = h * depth * 0.07

    return [
      `M ${mid} ${topY}`,
      `C ${mid + span * 0.28} ${topY + h * depth * 0.2}, ${right} ${topY + h * depth * 0.5}, ${right} ${botY - dip}`,
      `Q ${left + span * 0.78} ${botY + dip * 0.35}, ${left + span * 0.58} ${botY - dip * 0.15}`,
      `Q ${left + span * 0.4} ${botY + dip * 0.45}, ${left + span * 0.22} ${botY - dip * 0.1}`,
      `Q ${left + span * 0.1} ${botY + dip * 0.25}, ${left} ${botY - dip}`,
      `C ${left} ${topY + h * depth * 0.5}, ${mid - span * 0.28} ${topY + h * depth * 0.2}, ${mid} ${topY}`,
      'Z',
    ].join(' ')
  }

  const tiers: [number, number, number][] = [
    [0.04, 0.11, 0.14],
    [0.1, 0.17, 0.15],
    [0.18, 0.24, 0.16],
    [0.28, 0.32, 0.17],
    [0.4, 0.4, 0.18],
    [0.52, 0.46, 0.18],
    [0.64, 0.5, 0.15],
  ]

  const snowTiers = snow === 'none' ? [] : tiers.slice(0, snow === 'full' ? 5 : 3)

  const clipBase = `pine-${Math.round(x)}-${Math.round(s * 100)}-${lean < 0 ? 'l' : 'r'}`

  return (
    <g transform={`translate(${x - w / 2}, ${top})`}>
      {snowTiers.length > 0 ? (
        <defs>
          <linearGradient id={`${clipBase}-sg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#f4f7f9" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#d5dee4" stopOpacity="0.55" />
          </linearGradient>

          {snowTiers.map(([y, halfW, depth], i) => (
            <clipPath key={`clip-${i}`} id={`${clipBase}-s${i}`}>

              <path d={foliage(y, halfW, depth)} />
            </clipPath>

          ))}
        </defs>

      ) : null}

      <path
        d={[
          `M ${mid} ${h * 0.03}`,
          `C ${w * (cx + 0.14)} ${h * 0.2}, ${w * (cx + 0.32)} ${h * 0.45}, ${w * (cx + 0.42)} ${h * 0.72}`,
          `Q ${w * (cx + 0.2)} ${h * 0.78}, ${mid} ${h * 0.76}`,
          `Q ${w * (cx - 0.2)} ${h * 0.78}, ${w * (cx - 0.42)} ${h * 0.72}`,
          `C ${w * (cx - 0.32)} ${h * 0.45}, ${w * (cx - 0.14)} ${h * 0.2}, ${mid} ${h * 0.03}`,
          'Z',
        ].join(' ')}
      />

      {tiers.map(([y, halfW, depth]) => (
        <path key={`f-${y}`} d={foliage(y, halfW, depth)} />
      ))}

      {snowTiers.map(([y, halfW, depth], i) => {
        const apexY = h * y
        const left = mid - w * halfW
        const right = mid + w * halfW
        const tipH = h * depth * 0.28
        const bottom = apexY + tipH
        const span = right - left
        const seed = Math.abs(Math.sin((x + 1) * 12.9898 + (i + 1) * 78.233)) * 43758.5453
        const r = (n: number) => {
          const v = Math.abs(Math.sin(seed * (n + 1) * 1.173))
          return v - Math.floor(v)
        }
        const dip = (n: number) => tipH * (0.08 + r(n) * 0.28)
        const lift = (n: number) => tipH * (0.02 + r(n + 7) * 0.14)
        const px = (t: number) => left + span * t
        const baseOpacity = snow === 'full' ? 0.48 - i * 0.035 : 0.3 - i * 0.03

        const snowFill = [
          `M ${left} ${apexY}`,
          `L ${right} ${apexY}`,
          `L ${right} ${bottom - lift(0)}`,
          `Q ${px(0.93)} ${bottom + dip(1)}, ${px(0.82)} ${bottom - lift(2)}`,
          `Q ${px(0.72)} ${bottom + dip(3)}, ${px(0.62)} ${bottom - lift(4)}`,
          `Q ${px(0.52)} ${bottom + dip(5)}, ${px(0.42)} ${bottom - lift(6)}`,
          `Q ${px(0.32)} ${bottom + dip(7)}, ${px(0.22)} ${bottom - lift(8)}`,
          `Q ${px(0.12)} ${bottom + dip(9)}, ${px(0.05)} ${bottom - lift(10)}`,
          `Q ${px(0.02)} ${bottom + dip(11)}, ${left} ${bottom - lift(12)}`,
          'Z',
        ].join(' ')

        const shade = [
          `M ${left} ${bottom - tipH * 0.2}`,
          `L ${right} ${bottom - tipH * 0.2}`,
          `L ${right} ${bottom + tipH * 0.05}`,
          `Q ${px(0.7)} ${bottom + tipH * 0.2}, ${px(0.4)} ${bottom + tipH * 0.02}`,
          `Q ${px(0.2)} ${bottom + tipH * 0.18}, ${left} ${bottom}`,
          'Z',
        ].join(' ')

        return (
          <g key={`snow-${i}`} clipPath={`url(#${clipBase}-s${i})`}>
            <path d={shade} fill="#0a1a14" opacity={baseOpacity * 0.18} />
            <path d={snowFill} fill={`url(#${clipBase}-sg)`} opacity={baseOpacity} />

            <ellipse
              cx={mid + span * (0.12 + r(3) * 0.15)}
              cy={apexY + tipH * (0.2 + r(4) * 0.15)}
              rx={span * (0.06 + r(5) * 0.05)}
              ry={tipH * 0.08}
              fill="#ffffff"
              opacity={baseOpacity * 0.35}
            />
          </g>

        )
      })}

      <rect
        x={mid - trunkW / 2}
        y={h * 0.78}
        width={trunkW}
        height={h * 0.24}
        rx={trunkW * 0.22}
        fill="#18140f"
        opacity="0.62"
      />
    </g>

  )
}
