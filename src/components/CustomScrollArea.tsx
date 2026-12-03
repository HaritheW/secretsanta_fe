import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type UIEvent,
} from 'react'

type Axis = 'y' | 'x' | 'both'

interface CustomScrollAreaProps {
  children: ReactNode
  className?: string
  contentClassName?: string
  axis?: Axis
  style?: CSSProperties

  locked?: boolean
}

interface Metrics {
  scrollTop: number
  scrollLeft: number
  scrollHeight: number
  scrollWidth: number
  clientHeight: number
  clientWidth: number
}

const EMPTY: Metrics = {
  scrollTop: 0,
  scrollLeft: 0,
  scrollHeight: 0,
  scrollWidth: 0,
  clientHeight: 0,
  clientWidth: 0,
}

const GUTTER_Y = 14
const GUTTER_X = 14

const TRACK_INSET = 8
const THUMB_MIN = 32

export function CustomScrollArea({
  children,
  className = '',
  contentClassName = '',
  axis = 'y',
  style,
  locked = false,
}: CustomScrollAreaProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const [metrics, setMetrics] = useState<Metrics>(EMPTY)
  const dragRef = useRef<{ axis: 'y' | 'x'; startPos: number; startScroll: number } | null>(null)

  const showY = !locked && (axis === 'y' || axis === 'both')
  const showX = !locked && (axis === 'x' || axis === 'both')

  const measure = useCallback(() => {
    const el = viewportRef.current
    if (!el) return
    setMetrics({
      scrollTop: el.scrollTop,
      scrollLeft: el.scrollLeft,
      scrollHeight: el.scrollHeight,
      scrollWidth: el.scrollWidth,
      clientHeight: el.clientHeight,
      clientWidth: el.clientWidth,
    })
  }, [])

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return

    measure()

    const onResize = () => measure()
    window.addEventListener('resize', onResize)

    const ro = new ResizeObserver(() => measure())
    ro.observe(el)
    if (el.firstElementChild) ro.observe(el.firstElementChild)

    return () => {
      window.removeEventListener('resize', onResize)
      ro.disconnect()
    }
  }, [measure, children])

  const onScroll = (_e: UIEvent<HTMLDivElement>) => {
    measure()
  }

  const overflowY = showY && metrics.scrollHeight > metrics.clientHeight + 1
  const overflowX = showX && metrics.scrollWidth > metrics.clientWidth + 1

  const trackYLength = Math.max(
    metrics.clientHeight - TRACK_INSET * 2 - (overflowX ? GUTTER_X : 0),
    0
  )
  const trackXLength = Math.max(
    metrics.clientWidth - TRACK_INSET * 2 - (overflowY ? GUTTER_Y : 0),
    0
  )

  const thumbYHeight = overflowY
    ? Math.min(
        Math.max((metrics.clientHeight / metrics.scrollHeight) * trackYLength, THUMB_MIN),
        trackYLength
      )
    : 0
  const thumbYTop =
    overflowY && metrics.scrollHeight > metrics.clientHeight
      ? (metrics.scrollTop / (metrics.scrollHeight - metrics.clientHeight)) *
        (trackYLength - thumbYHeight)
      : 0

  const thumbXWidth = overflowX
    ? Math.min(
        Math.max((metrics.clientWidth / metrics.scrollWidth) * trackXLength, THUMB_MIN),
        trackXLength
      )
    : 0
  const thumbXLeft =
    overflowX && metrics.scrollWidth > metrics.clientWidth
      ? (metrics.scrollLeft / (metrics.scrollWidth - metrics.clientWidth)) *
        (trackXLength - thumbXWidth)
      : 0

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const drag = dragRef.current
      const el = viewportRef.current
      if (!drag || !el) return

      if (drag.axis === 'y') {
        const maxScroll = el.scrollHeight - el.clientHeight
        const track = trackYLength - thumbYHeight
        if (track <= 0) return
        const delta = event.clientY - drag.startPos
        el.scrollTop = Math.min(
          maxScroll,
          Math.max(0, drag.startScroll + (delta / track) * maxScroll)
        )
      } else {
        const maxScroll = el.scrollWidth - el.clientWidth
        const track = trackXLength - thumbXWidth
        if (track <= 0) return
        const delta = event.clientX - drag.startPos
        el.scrollLeft = Math.min(
          maxScroll,
          Math.max(0, drag.startScroll + (delta / track) * maxScroll)
        )
      }
    }

    const onUp = () => {
      dragRef.current = null
      document.body.style.userSelect = ''
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [thumbYHeight, thumbXWidth, trackYLength, trackXLength])

  const startDragY = (event: ReactPointerEvent) => {
    event.preventDefault()
    event.stopPropagation()
    dragRef.current = {
      axis: 'y',
      startPos: event.clientY,
      startScroll: viewportRef.current?.scrollTop || 0,
    }
    document.body.style.userSelect = 'none'
  }

  const startDragX = (event: ReactPointerEvent) => {
    event.preventDefault()
    event.stopPropagation()
    dragRef.current = {
      axis: 'x',
      startPos: event.clientX,
      startScroll: viewportRef.current?.scrollLeft || 0,
    }
    document.body.style.userSelect = 'none'
  }

  const jumpY = (event: ReactMouseEvent<HTMLDivElement>) => {
    const el = viewportRef.current
    if (!el || event.target !== event.currentTarget) return
    const rect = event.currentTarget.getBoundingClientRect()
    const y = event.clientY - rect.top
    const ratio = y / rect.height
    el.scrollTop = ratio * (el.scrollHeight - el.clientHeight)
  }

  const jumpX = (event: ReactMouseEvent<HTMLDivElement>) => {
    const el = viewportRef.current
    if (!el || event.target !== event.currentTarget) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const ratio = x / rect.width
    el.scrollLeft = ratio * (el.scrollWidth - el.clientWidth)
  }

  const viewportPadStyle: CSSProperties = {
    paddingRight: overflowY ? GUTTER_Y : undefined,
    paddingBottom: overflowX ? GUTTER_X : undefined,
  }

  return (
    <div className={`custom-scroll relative min-h-0 ${className}`} style={style}>
      <div
        ref={viewportRef}
        onScroll={onScroll}
        style={viewportPadStyle}
        className={`custom-scroll-viewport h-full max-h-[inherit] ${
          locked ? 'overflow-hidden' : 'overflow-scroll'
        } ${contentClassName}`}
      >
        {children}
      </div>

      {!locked && overflowY ? (
        <div
          className="custom-scroll-track-y"
          style={{
            top: TRACK_INSET,
            right: TRACK_INSET,
            bottom: TRACK_INSET + (overflowX ? GUTTER_X : 0),
            height: trackYLength || undefined,
          }}
          onMouseDown={jumpY}
          aria-hidden
        >
          <div
            className="custom-scroll-thumb"
            style={{ height: thumbYHeight, transform: `translateY(${thumbYTop}px)` }}
            onPointerDown={startDragY}
          />
        </div>

      ) : null}

      {!locked && overflowX ? (
        <div
          className="custom-scroll-track-x"
          style={{
            left: TRACK_INSET,
            bottom: TRACK_INSET,
            right: TRACK_INSET + (overflowY ? GUTTER_Y : 0),
            width: trackXLength || undefined,
          }}
          onMouseDown={jumpX}
          aria-hidden
        >
          <div
            className="custom-scroll-thumb"
            style={{ width: thumbXWidth, transform: `translateX(${thumbXLeft}px)` }}
            onPointerDown={startDragX}
          />
        </div>

      ) : null}
    </div>

  )
}
