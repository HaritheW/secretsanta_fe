import { useEffect, useRef } from 'react'
import { onCeremonyPerfMode } from '@/utils/ceremonyPerf'

interface Flake {
  x: number
  y: number
  r: number
  speed: number
  drift: number
  opacity: number
}

export function Snowfall({ density = 70 }: { density?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) return

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    let frame = 0
    let animationId = 0
    let paused = false
    const flakes: Flake[] = []

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const width = window.innerWidth
      const height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const createFlake = (randomY = false): Flake => ({
      x: Math.random() * window.innerWidth,
      y: randomY ? Math.random() * window.innerHeight : -10,
      r: Math.random() * 2.4 + 0.6,
      speed: Math.random() * 0.8 + 0.3,
      drift: Math.random() * 0.6 - 0.3,
      opacity: Math.random() * 0.5 + 0.25,
    })

    const init = () => {
      resize()
      flakes.length = 0
      for (let i = 0; i < density; i += 1) flakes.push(createFlake(true))
    }

    const draw = () => {
      animationId = requestAnimationFrame(draw)
      if (paused) return

      frame += 1
      const width = window.innerWidth
      const height = window.innerHeight
      ctx.clearRect(0, 0, width, height)
      for (const flake of flakes) {
        flake.y += flake.speed
        flake.x += Math.sin((frame + flake.x) * 0.004) * flake.drift
        if (flake.y > height + 8) {
          Object.assign(flake, createFlake(false), { y: -8 })
        }
        ctx.beginPath()
        ctx.fillStyle = `rgba(243, 235, 224, ${flake.opacity})`
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    init()
    draw()
    window.addEventListener('resize', resize)
    const stopPerfListen = onCeremonyPerfMode((active) => {
      paused = active
      if (active) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
    })
    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
      stopPerfListen()
    }
  }, [density])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1] opacity-75"
    />
  )
}
