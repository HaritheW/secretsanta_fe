import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'
interface ScratchCardProps {
  revealText: string
  subtitle?: string
  onComplete: () => void

  threshold?: number
}

const HAND_CURSOR =
  'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'32\' height=\'32\' viewBox=\'0 0 32 32\'%3E%3Cpath fill=\'%23f3ebe0\' stroke=\'%231a2a22\' stroke-width=\'1.5\' d=\'M14 3.5c-.8 0-1.5.7-1.5 1.5v10.2l-2.1-2.1a1.7 1.7 0 0 0-2.5 0 1.7 1.7 0 0 0 0 2.5l5.4 5.4c.5.5 1.1.8 1.8.8h5.6c1.2 0 2.2-.9 2.4-2.1l1.1-6.2c.2-1.1-.6-2.1-1.7-2.1h-3.5V5c0-.8-.7-1.5-1.5-1.5h-3.5z\'/%3E%3C/svg%3E") 6 2, pointer'

export function ScratchCard({
  revealText,
  subtitle = 'Scratch to reveal',
  onComplete,
  threshold = 0.8,
}: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const drawing = useRef(false)
  const completed = useRef(false)
  const scratched = useRef(false)
  const lastPoint = useRef<{ x: number; y: number } | null>(null)
  const measurePending = useRef(false)
  const [done, setDone] = useState(false)
  const foilReady = useRef(false)
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap || completed.current || scratched.current) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const width = Math.ceil(wrap.clientWidth)
    const height = Math.ceil(wrap.clientHeight)
    if (width < 2 || height < 2) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.ceil(width * dpr)
    canvas.height = Math.ceil(height * dpr)

    canvas.style.width = '100%'
    canvas.style.height = '100%'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const grad = ctx.createLinearGradient(0, 0, width, height)
    grad.addColorStop(0, '#f3e0a0')
    grad.addColorStop(0.3, '#d4b24a')
    grad.addColorStop(0.65, '#b8922a')
    grad.addColorStop(1, '#8a6e18')
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, width, height)

    ctx.fillStyle = 'rgba(255,255,255,0.14)'
    for (let i = 0; i < 70; i += 1) {
      ctx.fillRect(Math.random() * width, Math.random() * height, 1 + Math.random() * 12, 1)
    }
    ctx.fillStyle = 'rgba(0,0,0,0.07)'
    for (let i = 0; i < 50; i += 1) {
      ctx.fillRect(Math.random() * width, Math.random() * height, 2 + Math.random() * 10, 1)
    }

    ctx.fillStyle = 'rgba(40,28,12,0.45)'
    ctx.font = '600 14px Outfit, system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('Scratch here ✦', width / 2, height / 2)
    foilReady.current = true
  }, [])

  useEffect(() => {

    let alive = true
    const paint = () => {
      if (alive) paintFoil()
    }
    const raf = requestAnimationFrame(paint)
    const t1 = window.setTimeout(paint, 400)
    const t2 = window.setTimeout(paint, 900)

    const wrap = wrapRef.current
    const ro = wrap
      ? new ResizeObserver(() => {
          if (!completed.current && !scratched.current) paintFoil()
        })
      : null
    if (wrap && ro) ro.observe(wrap)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      ro?.disconnect()
    }
  }, [paintFoil])

  const getLocal = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    if (rect.width < 1 || rect.height < 1) return null

    const scaleX = canvas.clientWidth / rect.width
    const scaleY = canvas.clientHeight / rect.height
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    }
  }

  const scratchTo = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas || completed.current || !foilReady.current) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    const point = getLocal(clientX, clientY)
    if (!point) return

    scratched.current = true
    ctx.globalCompositeOperation = 'destination-out'
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = 56

    if (lastPoint.current) {
      const dx = point.x - lastPoint.current.x
      const dy = point.y - lastPoint.current.y
      const dist = Math.hypot(dx, dy)
      const steps = Math.max(1, Math.ceil(dist / 8))
      for (let i = 1; i <= steps; i += 1) {
        const t = i / steps
        const x = lastPoint.current.x + dx * t
        const y = lastPoint.current.y + dy * t
        ctx.beginPath()
        ctx.arc(x, y, 28, 0, Math.PI * 2)
        ctx.fill()
      }
    } else {
      ctx.beginPath()
      ctx.arc(point.x, point.y, 28, 0, Math.PI * 2)
      ctx.fill()
    }
    lastPoint.current = point
  }

  const finish = useCallback(() => {
    if (completed.current) return
    completed.current = true
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) {
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, canvas.width, canvas.height)
    }
    setDone(true)
    onCompleteRef.current()
  }, [])

  const measureCleared = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || completed.current) return
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    const { width, height } = canvas
    if (width < 2 || height < 2) return

    const pixels = ctx.getImageData(0, 0, width, height).data
    let clear = 0
    let total = 0
    for (let i = 3; i < pixels.length; i += 16) {
      total += 1
      if (pixels[i] < 40) clear += 1
    }

    if (total > 0 && clear / total >= threshold) {
      finish()
    }
  }, [finish, threshold])

  const scheduleMeasure = () => {
    if (measurePending.current || completed.current) return
    measurePending.current = true
    requestAnimationFrame(() => {
      measurePending.current = false
      measureCleared()
    })
  }

  const onPointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (completed.current) return
    e.preventDefault()
    drawing.current = true
    lastPoint.current = null
    e.currentTarget.setPointerCapture(e.pointerId)
    scratchTo(e.clientX, e.clientY)
    scheduleMeasure()
  }

  const onPointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || completed.current) return
    scratchTo(e.clientX, e.clientY)
    scheduleMeasure()
  }

  const onPointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    drawing.current = false
    lastPoint.current = null
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {

    }
    measureCleared()
  }

  return (
    <div
      ref={wrapRef}
      className="relative mx-auto aspect-[1.55/1] w-full max-w-md overflow-visible rounded-2xl border border-gold/40 bg-[linear-gradient(160deg,rgba(26,92,66,0.88),rgba(10,42,31,0.9))] shadow-[0_24px_60px_rgba(0,0,0,0.4)] backdrop-blur-md select-none"
    >
      <div className="absolute inset-0 overflow-hidden rounded-2xl">
      <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <p className="text-[11px] uppercase tracking-[0.22em] text-mist">{subtitle}</p>

        <p
          className={`mt-3 font-display text-4xl text-gold-soft text-glow-gold transition-transform duration-700 md:text-5xl ${
            done ? 'scale-105' : 'scale-100'
          }`}
        >
          {revealText}
        </p>

      </div>

      <canvas
        ref={canvasRef}
        className={`absolute inset-0 block h-full w-full touch-none transition-opacity duration-500 ${
          done ? 'pointer-events-none opacity-0' : ''
        }`}
        style={{ cursor: done ? 'default' : HAND_CURSOR }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={(e) => {
          if (drawing.current) onPointerUp(e)
        }}
      />
      </div>

    </div>

  )
}
