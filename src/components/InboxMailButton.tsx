import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Button } from '@/components/ui'
import { ScrollMoreHint, useCanScrollMore } from '@/components/ScrollMoreHint'
import * as employeeService from '@/services/employeeService'
import type { AnonymousMessage } from '@/services/employeeService'
import { formatDate } from '@/utils/format'

const POLL_MS = 10_000

const SPARKLES = [
  { top: '2%', left: '8%', size: 5, delay: 0 },
  { top: '12%', right: '4%', size: 4, delay: 0.35 },
  { top: '48%', left: '-2%', size: 3.5, delay: 0.7 },
  { bottom: '18%', right: '0%', size: 4.5, delay: 1.05 },
  { bottom: '6%', left: '18%', size: 3, delay: 0.5 },
] as const

function GoldSparkle({
  size,
  delay,
  style,
}: {
  size: number
  delay: number
  style: CSSProperties
}) {
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute z-10 text-gold-soft"
      style={{ ...style, width: size, height: size }}
      initial={{ opacity: 0, scale: 0.4 }}
      animate={{
        opacity: [0, 1, 0.35, 1, 0],
        scale: [0.4, 1.15, 0.75, 1.05, 0.35],
        rotate: [0, 35, -20, 15, 0],
      }}
      transition={{ duration: 2.1, repeat: Infinity, delay, ease: 'easeInOut' }}
    >
      <svg viewBox="0 0 12 12" className="h-full w-full drop-shadow-[0_0_4px_rgba(224,197,106,0.85)]">
        <path
          d="M6 0.5 L7.1 4.4 L11.5 6 L7.1 7.6 L6 11.5 L4.9 7.6 L0.5 6 L4.9 4.4 Z"
          fill="#e0c56a"
        />
      </svg>

    </motion.span>

  )
}

function ParchmentMail({ open = false, className = '' }: { open?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 120 84" className={className} fill="none" aria-hidden>
      <defs>
        <linearGradient id="parchBody" x1="10" y1="18" x2="110" y2="78">
          <stop stopColor="#f6ecd8" />
          <stop offset="0.55" stopColor="#e8d5b0" />
          <stop offset="1" stopColor="#d4b889" />
        </linearGradient>

        <linearGradient id="parchFlap" x1="60" y1="12" x2="60" y2="52">
          <stop stopColor="#f3e6c8" />
          <stop offset="1" stopColor="#c9a66a" />
        </linearGradient>

        <linearGradient id="parchSeal" x1="48" y1="40" x2="72" y2="62">
          <stop stopColor="#e0c56a" />
          <stop offset="1" stopColor="#a8781a" />
        </linearGradient>

      </defs>

      <ellipse cx="60" cy="76" rx="38" ry="4" fill="#000" opacity="0.18" />

      <path
        d="M12 24h96v46c0 4.4-3.6 8-8 8H20c-4.4 0-8-3.6-8-8V24Z"
        fill="url(#parchBody)"
        stroke="#c9a227"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />

      {open ? (
        <g opacity="0.35">
          <line x1="30" y1="40" x2="90" y2="40" stroke="#7a5c32" strokeWidth="1.2" />
          <line x1="30" y1="48" x2="84" y2="48" stroke="#7a5c32" strokeWidth="1.2" />
          <line x1="30" y1="56" x2="78" y2="56" stroke="#7a5c32" strokeWidth="1.2" />
        </g>

      ) : null}

      <path
        d="M12 24 L60 54 L108 24"
        fill="none"
        stroke="#c9a227"
        strokeOpacity="0.4"
        strokeWidth="1.25"
      />
      <path d="M12 24 L60 54 L108 24 L108 70 L12 70 Z" fill="#ead7b2" opacity="0.35" />

      <path
        d="M12 24 L60 52 L108 24 L100 16c-2.2-2.4-5.4-3.8-8.8-3.8H29.8C26.4 12.2 23.2 13.6 21 16L12 24Z"
        fill="url(#parchFlap)"
        stroke="#c9a227"
        strokeOpacity="0.65"
        strokeWidth="1.4"
      />

      <circle cx="60" cy="48" r="9.5" fill="url(#parchSeal)" stroke="#f0d78a" strokeWidth="1" />
      <circle cx="60" cy="48" r="5.5" fill="none" stroke="#f6e7b0" strokeOpacity="0.7" strokeWidth="1" />
      <path
        d="M57.2 45.2c1.1-1.3 4.5-1.3 5.6 0 .7.8.6 1.9-.1 2.6l-2.7 2.7-2.7-2.7c-.7-.7-.8-1.8-.1-2.6Z"
        fill="#fff6d6"
        opacity="0.55"
      />
    </svg>

  )
}

export function InboxMailButton() {
  const reduce = useReducedMotion()
  const [messages, setMessages] = useState<AnonymousMessage[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [open, setOpen] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const bodyScrollRef = useRef<HTMLDivElement | null>(null)
  const active = messages.find((message) => message.id === activeId) || messages[0] || null
  const bodyCanScrollMore = useCanScrollMore(bodyScrollRef, [open, active?.id, active?.content])

  const refresh = useCallback(async () => {
    try {
      const data = await employeeService.getReceivedMessages()
      setMessages(data.messages)
      setUnreadCount(data.unreadCount)
      return data.messages
    } catch {
      return null
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  const shouldPoll = messages.length === 0 || unreadCount > 0

  useEffect(() => {
    if (!shouldPoll) return
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') void refresh()
    }, POLL_MS)
    return () => clearInterval(id)
  }, [shouldPoll, refresh])

  const openInbox = async () => {
    setOpen(true)
    const latest = (await refresh()) || messages
    if (latest.length === 0) return

    const firstUnread = latest.find((m) => !m.isRead)
    const pick = firstUnread || latest[0]
    setActiveId(pick.id)

    if (!pick.isRead) {
      try {
        const updated = await employeeService.markMessageRead(pick.id)
        setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
        setUnreadCount((n) => Math.max(0, n - 1))
      } catch {

      }
    }
  }

  const selectMessage = async (message: AnonymousMessage) => {
    setActiveId(message.id)
    if (message.isRead) return
    try {
      const updated = await employeeService.markMessageRead(message.id)
      setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
      setUnreadCount((n) => Math.max(0, n - 1))
    } catch {

    }
  }

  if (messages.length === 0) return null

  const hasUnread = unreadCount > 0

  return (
    <>
      <div
        className={`relative ${hasUnread ? '-my-1 mr-2 px-1.5 py-1 sm:mr-3' : ''}`}
      >
        {hasUnread && !reduce
          ? SPARKLES.map((sparkle, i) => (
              <GoldSparkle
                key={i}
                size={sparkle.size}
                delay={sparkle.delay}
                style={{
                  top: 'top' in sparkle ? sparkle.top : undefined,
                  bottom: 'bottom' in sparkle ? sparkle.bottom : undefined,
                  left: 'left' in sparkle ? sparkle.left : undefined,
                  right: 'right' in sparkle ? sparkle.right : undefined,
                }}
              />
            ))
          : null}
        <motion.button
          type="button"
          onClick={() => void openInbox()}
          className="relative flex items-center justify-center bg-transparent p-0 drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)] hover:brightness-110"
          aria-label={hasUnread ? 'New Christmas note' : 'Christmas notes'}
          title={hasUnread ? 'New note' : 'Your notes'}
          animate={
            hasUnread && !reduce
              ? {
                  y: [0, -8, -2, -10, 0],
                  x: [0, 5, -4, 3, 0],
                  rotate: [0, -14, 11, -7, 0],
                }
              : { y: 0, x: 0, rotate: 0 }
          }
          transition={
            hasUnread && !reduce
              ? { duration: 1.35, repeat: Infinity, ease: 'easeInOut' }
              : { type: 'spring', stiffness: 220, damping: 18 }
          }
        >
          <ParchmentMail
            open={!hasUnread}
            className={
              hasUnread
                ? 'h-12 w-[4.25rem] sm:h-14 sm:w-[5rem]'
                : 'h-8 w-[2.85rem] sm:h-9 sm:w-12'
            }
          />
        </motion.button>

      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 160, damping: 18 }}
              className="letter-sheet flex h-[min(80dvh,40rem)] max-h-[min(80dvh,40rem)] w-full max-w-xl flex-col !overflow-hidden px-7 py-8 text-left sm:px-10 sm:py-10"
              style={{ height: 'min(80dvh, 40rem)', maxHeight: 'min(80dvh, 40rem)', overflow: 'hidden' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="shrink-0">
                <p className="font-hand text-[1.75rem] leading-none text-[#5c4a38]/80 italic">
                  Left where only you would look
                </p>
                <p className="font-hand mt-2 text-xl italic text-[#8a6a3a]">
                  A hint: whoever wrote this stayed unsigned.
                </p>
                <p className="font-hand mt-6 text-[2rem] leading-none text-[#2a2118]">Dear you,</p>

                {messages.length > 1 ? (
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {messages.map((message, index) => {
                      const selected = message.id === active?.id
                      return (
                        <li key={message.id}>
                          <button
                            type="button"
                            onClick={() => void selectMessage(message)}
                            className={`font-hand rounded-md border px-3 py-1 text-lg transition ${
                              selected
                                ? 'border-[#8a6a3a]/50 bg-[#2c2118]/10 text-[#2c2118]'
                                : 'border-[#8a6a3a]/25 text-[#5c4a38] hover:border-[#8a6a3a]/40'
                            }`}
                          >
                            Page {index + 1}
                            {!message.isRead ? ' · new' : ''}
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                ) : null}
              </div>

              {active ? (
                <div className="letter-body-frame mt-4">
                  <div ref={bodyScrollRef} className="letter-body-scroll pr-1">
                    <p className="font-hand whitespace-pre-wrap break-words pb-10 text-[1.55rem] leading-8 text-[#2a2118] [overflow-wrap:anywhere]">
                      {active.content}
                    </p>
                  </div>
                  <ScrollMoreHint
                    visible={bodyCanScrollMore}
                    onClick={() => {
                      bodyScrollRef.current?.scrollBy({
                        top: Math.max(bodyScrollRef.current.clientHeight * 0.55, 120),
                        behavior: 'smooth',
                      })
                    }}
                  />
                </div>
              ) : null}

              <div className="mt-4 shrink-0">
                {active ? (
                  <div className="flex items-end justify-between gap-4">
                    <p className="font-hand max-w-[45%] text-left text-lg leading-snug text-[#8a6a3a]">
                      Arrived {formatDate(active.sentAt, true)}
                    </p>
                    <div className="text-right">
                      <p className="font-hand text-[1.55rem] leading-tight text-[#2a2118]">
                        With a bow and no address,
                      </p>
                      <p className="font-hand mt-1 text-[1.35rem] italic text-[#8a6a3a]">
                        someone the trees won’t name
                      </p>
                    </div>
                  </div>
                ) : null}

                <div className="mt-6 flex justify-end">
                  <Button
                    variant="ghost"
                    className="!border-[#8a6a3a]/35 !text-[#3a2a1a] sm:min-w-28"
                    onClick={() => setOpen(false)}
                  >
                    Close
                  </Button>
                </div>
              </div>
            </motion.div>

          </motion.div>

        ) : null}
      </AnimatePresence>

    </>

  )
}
