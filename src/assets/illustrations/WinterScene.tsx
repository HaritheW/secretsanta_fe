export function WinterScene({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 640 280"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#0b241c" />
          <stop offset="1" stopColor="#071510" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="glow" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop stopColor="#c9a227" stopOpacity="0.35" />
          <stop offset="1" stopColor="#c9a227" stopOpacity="0" />
        </linearGradient>

      </defs>

      <rect width="640" height="280" fill="url(#sky)" />
      <ellipse cx="470" cy="168" rx="48" ry="56" fill="url(#glow)" />

      <g fill="#0a2a1f" opacity="0.75">
        <path d="M72 220 L96 140 L120 220 Z" />
        <path d="M150 220 L180 118 L210 220 Z" />
        <path d="M230 220 L250 150 L270 220 Z" />
        <path d="M520 220 L552 128 L584 220 Z" />
        <path d="M560 220 L590 150 L620 220 Z" />
      </g>

      <g fill="#123d2f">
        <path d="M40 230 L70 148 L100 230 Z" />
        <path d="M100 230 L135 120 L170 230 Z" />
        <path d="M400 230 L440 110 L480 230 Z" />
        <path d="M470 230 L510 135 L550 230 Z" />
      </g>

      <rect x="300" y="158" width="78" height="52" rx="3" fill="#1a2e26" />
      <path d="M290 160 L339 118 L388 160 Z" fill="#0f3d2e" />
      <rect x="328" y="176" width="22" height="28" fill="#c9a227" opacity="0.55" />
      <rect x="308" y="168" width="14" height="12" fill="#e0c56a" opacity="0.35" />
      <rect x="356" y="168" width="14" height="12" fill="#e0c56a" opacity="0.28" />
      <rect x="348" y="126" width="10" height="22" fill="#3a2218" />

      <path
        d="M0 230 C120 210, 220 245, 320 228 C420 210, 520 240, 640 222 L640 280 L0 280 Z"
        fill="#0a1f18"
      />
      <path
        d="M0 236 C140 220, 260 248, 360 232 C470 214, 560 242, 640 230"
        stroke="#f3ebe0"
        strokeOpacity="0.12"
        strokeWidth="3"
      />
    </svg>

  )
}
