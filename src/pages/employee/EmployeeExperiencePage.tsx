import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { GiftBox } from '@/assets/illustrations/GiftBox'
import { HollySprig } from '@/assets/illustrations/HollySprig'
import { ScratchCard } from '@/components/ScratchCard'
import { SettledSnow } from '@/components/SettledSnow'
import { ConfettiBurst } from '@/components/ConfettiBurst'
import { ScrollMoreHint, useCanScrollMore } from '@/components/ScrollMoreHint'
import { Alert, Button, LoadingScreen } from '@/components/ui'
import * as employeeService from '@/services/employeeService'
import type { AnonymousMessage, QuestionnaireResponses } from '@/services/employeeService'
import { getErrorMessage } from '@/services/api'
import {
  DISPLAY_KEYS,
  FIELD_LABELS,
  formatResponseValue,
  hasResponseValue,
} from '@/utils/questionnaireCopy'
import { useAuthStore } from '@/store/authStore'

type Phase = 'loading' | 'waiting' | 'gift' | 'scratch' | 'revealed' | 'actions'
type Panel = 'none' | 'letter' | 'note'

const LETTER_PROMPTS: Partial<Record<keyof QuestionnaireResponses, string>> = {
  giftCategory: 'Preferred gift category',
  hobbiesInterests: 'How they spend free hours',
  giftExperience: 'The kind of gift that lands',
  styleTheme: 'Style and theme',
  styleThemeOther: 'Style in their own words',
  wishlist: 'Things they have been eyeing',
  santaNotes: 'What Santa should avoid or remember',
  optionalMessage: 'A margin note for Santa',
}

export function EmployeeExperiencePage() {
  const user = useAuthStore((s) => s.user)
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState<Phase>('loading')
  const [error, setError] = useState<string | null>(null)
  const [recipient, setRecipient] = useState<string | null>(null)
  const [openLid, setOpenLid] = useState(false)
  const [bouncing, setBouncing] = useState(true)
  const [confetti, setConfetti] = useState(false)
  const [showContinue, setShowContinue] = useState(false)
  const [panel, setPanel] = useState<Panel>('none')
  const [responses, setResponses] = useState<QuestionnaireResponses | null>(null)
  const [outgoing, setOutgoing] = useState<AnonymousMessage | null>(null)
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [justSent, setJustSent] = useState(false)
  const noteScrollRef = useRef<HTMLDivElement | null>(null)
  const noteCanScrollMore = useCanScrollMore(noteScrollRef, [
    panel,
    outgoing?.content,
    outgoing?.isSent,
    draft,
  ])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const status = await employeeService.getAssignmentStatus()
        if (!alive) return

        if (status.isRevealed && status.recipient) {
          setRecipient(status.recipient.name)
          setOpenLid(true)
          setPhase('actions')
          setShowContinue(true)
          return
        }

        if (!status.revealActive || !status.hasAssignment) {
          setPhase('waiting')
          return
        }

        setPhase('gift')
      } catch (err) {
        if (!alive) return
        setError(getErrorMessage(err))
        setPhase('waiting')
      }
    })()
    return () => {
      alive = false
    }
  }, [])

  const openGift = async () => {
    if (phase !== 'gift' || busy) return
    setBusy(true)
    setError(null)
    setBouncing(false)
    try {
      const result = await employeeService.revealAssignment()
      setRecipient(result.recipient.name)
      setOpenLid(true)
      window.setTimeout(() => {
        setPhase('scratch')
        setBusy(false)
      }, reduce ? 200 : 900)
    } catch (err) {
      setError(getErrorMessage(err))
      setBouncing(true)
      setBusy(false)
    }
  }

  const onScratchDone = () => {
    setConfetti(true)
    setPhase('revealed')
    window.setTimeout(() => setShowContinue(true), reduce ? 200 : 700)
  }

  const openLetter = async () => {
    setPanel('letter')
    setError(null)
    try {
      const data = await employeeService.getRecipientQuestionnaire()
      setResponses(data.questionnaire?.responses || null)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const openNote = async () => {
    setPanel('note')
    setJustSent(false)
    setError(null)
    try {
      const message = await employeeService.getOutgoingMessage()
      setOutgoing(message)
      setDraft(message?.content || '')
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const sendNote = async () => {
    if (!draft.trim()) {
      setError('Write a short note first')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const message = await employeeService.upsertMessage(draft.trim(), true)
      setJustSent(true)
      setOutgoing(message)
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  if (phase === 'loading') {
    return (
      <div className="relative flex h-full items-center justify-center">
        <LoadingScreen label="Preparing your gift…" />
      </div>

    )
  }

  const firstName = user?.name?.split(' ')[0] || 'friend'
  const recipientFirstName = recipient?.split(' ')[0] || recipient

  return (
    <div className="relative -mx-4 h-full overflow-hidden px-4 md:-mx-6">
      <ConfettiBurst active={confetti} />

      <div className="relative z-10 mx-auto flex h-full max-w-xl flex-col items-center justify-center py-4 text-center">
        {error ? (
          <div className="mb-4 w-full max-w-md">
            <Alert tone="error">{error}</Alert>

          </div>

        ) : null}

        <AnimatePresence mode="wait">
          {phase === 'waiting' ? (
            <motion.div
              key="waiting"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="w-full drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)]"
            >
              <HollySprig className="mx-auto h-14 w-14" />
              <p className="mt-4 text-[11px] uppercase tracking-[0.28em] text-gold-soft">
                Held in the hush
              </p>

              <h1 className="mt-3 font-display text-4xl text-cream md:text-5xl">
                Fate is still wrapping the bow
              </h1>

              <p className="mx-auto mt-3 max-w-md text-sm text-mist">
                Somewhere in the dark, a name is being kept. It will find its way to your hands when the trees say so.
              </p>

              <GiftBox className="mx-auto mt-8 h-44 w-52 opacity-80" />
            </motion.div>

          ) : null}

          {phase === 'gift' ? (
            <motion.div
              key="gift"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.35 }}
              className="w-full drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)]"
            >
              <p className="text-[11px] uppercase tracking-[0.28em] text-gold-soft">
                Hello, {firstName}
              </p>

              <h1 className="mt-3 whitespace-nowrap px-1 font-display text-[1.65rem] leading-tight text-cream sm:text-4xl md:text-5xl">
                Someone’s winter is hiding here
              </h1>

              <p className="mx-auto mt-3 max-w-md text-sm text-mist">
                Press the bow like a doorbell. The night will answer with a name.
              </p>

              <motion.button
                type="button"
                onClick={openGift}
                disabled={busy}
                className="mx-auto mt-8 block cursor-pointer border-0 bg-transparent p-0 disabled:opacity-70"
                animate={
                  bouncing && !reduce
                    ? { y: [0, -16, 0], rotate: [0, -3, 3, 0], scale: [1, 1.03, 1] }
                    : openLid
                      ? { y: [0, -28, 8, 0], scale: [1, 1.08, 0.96, 1], rotate: [0, -6, 4, 0] }
                      : { y: 0, rotate: 0, scale: 1 }
                }
                transition={
                  bouncing && !reduce
                    ? { duration: 1.4, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 0.85, ease: [0.22, 1, 0.36, 1] }
                }
                whileHover={reduce || !bouncing ? undefined : { scale: 1.05 }}
                whileTap={reduce || !bouncing ? undefined : { scale: 0.96 }}
                aria-label="Open gift"
              >
                <GiftBox open={openLid} className="h-52 w-64 drop-shadow-[0_20px_40px_rgba(0,0,0,0.45)]" />
              </motion.button>

              <p className="mt-4 text-xs tracking-[0.18em] text-mist uppercase">
                {busy ? 'Opening…' : 'Tap to open'}
              </p>

            </motion.div>

          ) : null}

          {phase === 'scratch' && recipient ? (
            <motion.div
              key="scratch"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)]"
            >
              <p className="text-[11px] uppercase tracking-[0.28em] text-gold-soft">
                The trees already know
              </p>

              <h2 className="mt-2 font-display text-3xl text-cream">Scratch until you do</h2>

              <motion.div
                initial={
                  reduce
                    ? false
                    : { y: -220, scale: 0.35, rotate: -28, opacity: 0, filter: 'blur(6px)' }
                }
                animate={{ y: 0, scale: 1, rotate: 0, opacity: 1, filter: 'blur(0px)' }}
                transition={{ type: 'spring', stiffness: 110, damping: 13, mass: 1 }}
                className="mt-8"
              >
                <ScratchCard
                  revealText={recipientFirstName || recipient}
                  subtitle="Fate wrote this name for you"
                  threshold={0.8}
                  onComplete={onScratchDone}
                />
              </motion.div>

              <p className="mt-4 text-sm text-mist">
                Keep going until gold becomes a name.
              </p>

            </motion.div>

          ) : null}

          {(phase === 'revealed' || phase === 'actions') && recipient ? (
            <motion.div
              key="revealed"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)]"
            >
              <div className="mx-auto inline-block max-w-full rounded-2xl bg-night/45 px-6 py-4 backdrop-blur-md md:px-8 md:py-5">
                <p className="text-[11px] uppercase tracking-[0.28em] text-gold-soft">
                  You are the Secret Santa of
                </p>

                <motion.h1
                  className="mt-3 font-display text-5xl text-balance break-words text-gold-soft text-glow-gold md:text-6xl"
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                >
                  {recipient}
                </motion.h1>

              </div>

              <GiftBox open className="mx-auto mt-6 h-36 w-44" />

              <AnimatePresence mode="wait">
                {showContinue && phase === 'revealed' ? (
                  <motion.div
                    key="continue"
                    initial={{ opacity: 0, y: 12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      reduce
                        ? { opacity: 0 }
                        : { opacity: 0, y: -18, scale: 0.9, filter: 'blur(4px)' }
                    }
                    transition={{ duration: reduce ? 0.2 : 0.35 }}
                    className="mt-8"
                  >
                    <Button
                      className="min-w-52"
                      onClick={() => setPhase('actions')}
                    >
                      Unwrap the next step ✦
                    </Button>

                  </motion.div>

                ) : null}

                {phase === 'actions' ? (
                  <motion.div
                    key="actions"
                    initial="hidden"
                    animate="show"
                    className="mt-8 grid gap-3 sm:grid-cols-2"
                    variants={{
                      hidden: {},
                      show: {
                        transition: {
                          staggerChildren: reduce ? 0 : 0.12,
                          delayChildren: reduce ? 0 : 0.08,
                        },
                      },
                    }}
                  >
                    <motion.button
                      type="button"
                      onClick={openLetter}
                      variants={{
                        hidden: reduce
                          ? { opacity: 0 }
                          : { opacity: 0, y: 28, scale: 0.92, rotate: -2 },
                        show: {
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          rotate: 0,
                          transition: { type: 'spring', stiffness: 160, damping: 16 },
                        },
                      }}
                      className="relative overflow-visible rounded-2xl border border-gold/25 bg-night/45 px-5 py-5 text-left backdrop-blur-md transition hover:border-gold/50 hover:bg-night/60"
                    >
                      <SettledSnow />
                      <p className="font-display text-xl text-cream">Open their letter</p>

                      <p className="mt-1 text-xs text-mist">
                        Clues they left for whoever draws their name.
                      </p>

                    </motion.button>

                    <motion.button
                      type="button"
                      onClick={openNote}
                      variants={{
                        hidden: reduce
                          ? { opacity: 0 }
                          : { opacity: 0, y: 28, scale: 0.92, rotate: 2 },
                        show: {
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          rotate: 0,
                          transition: { type: 'spring', stiffness: 160, damping: 16 },
                        },
                      }}
                      className="relative overflow-visible rounded-2xl border border-gold/25 bg-night/45 px-5 py-5 text-left backdrop-blur-md transition hover:border-gold/50 hover:bg-night/60"
                    >
                      <SettledSnow />
                      <p className="font-display text-xl text-cream">Send a note</p>

                      <p className="mt-1 text-xs text-mist">One unsigned Christmas whisper.</p>

                    </motion.button>

                  </motion.div>

                ) : null}
              </AnimatePresence>

            </motion.div>

          ) : null}
        </AnimatePresence>

      </div>

      <AnimatePresence>
        {panel !== 'none' ? (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPanel('none')}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 24, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 160, damping: 18 }}
              className={`${
                panel === 'note'
                  ? 'letter-sheet flex h-[min(80dvh,40rem)] max-h-[min(80dvh,40rem)] w-full max-w-xl flex-col !overflow-hidden px-7 py-8 sm:px-10 sm:py-10'
                  : 'parchment-card flex max-h-[min(80dvh,40rem)] w-full max-w-lg flex-col !overflow-hidden p-6 pt-8'
              } text-left`}
              style={
                panel === 'note'
                  ? { height: 'min(80dvh, 40rem)', maxHeight: 'min(80dvh, 40rem)', overflow: 'hidden' }
                  : { maxHeight: 'min(80dvh, 40rem)' }
              }
              onClick={(e) => e.stopPropagation()}
            >
              {panel === 'letter' ? (
                <>
                  <div className="shrink-0">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8a6a3a]">
                      Breadcrumbs from
                    </p>
                    <h3 className="mt-1 font-display text-3xl text-[#2c2118]">
                      {recipientFirstName || recipient}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#5c4a38]">
                      These are the crumbs they scattered on purpose. Follow them.
                    </p>
                  </div>
                  <div className="mt-5 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain pr-1 [-webkit-overflow-scrolling:touch]">
                    {responses ? (
                      DISPLAY_KEYS.map((key) => {
                        const raw = responses[key]
                        if (!hasResponseValue(raw)) return null
                        if (key === 'styleThemeOther' && responses.styleTheme !== 'other') {
                          return null
                        }
                        const value = formatResponseValue(key, raw)
                        return (
                          <div key={key} className="border-b border-[#8a6a3a]/20 pb-3">
                            <p className="text-[11px] uppercase tracking-[0.14em] text-[#8a6a3a]">
                              {LETTER_PROMPTS[key] || FIELD_LABELS[key]}
                            </p>
                            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#2c2118]">
                              {value}
                            </p>
                          </div>
                        )
                      })
                    ) : (
                      <p className="text-sm text-[#5c4a38]">
                        The page is blank. They haven’t left clues yet.
                      </p>
                    )}
                  </div>
                  <div className="mt-5 flex shrink-0 justify-end">
                    <Button
                      variant="ghost"
                      className="!border-[#8a6a3a]/35 !text-[#3a2a1a] sm:min-w-28"
                      onClick={() => setPanel('none')}
                    >
                      Close
                    </Button>
                  </div>
                </>
              ) : null}

              {panel === 'note' ? (
                <>
                  <div className="shrink-0">
                    <p className="font-hand text-[1.75rem] leading-none text-[#5c4a38]/80 italic">
                      From the hush between carols
                    </p>
                    <p className="font-hand mt-2 text-xl italic text-[#8a6a3a]">
                      A hint: your name never travels with this page.
                    </p>
                    <p className="font-hand mt-6 text-[2rem] leading-none text-[#2a2118]">
                      Dear {recipient?.split(' ')[0] || 'you'},
                    </p>
                  </div>

                  <div className="letter-body-frame mt-1">
                    <div ref={noteScrollRef} className="letter-body-scroll pr-1">
                      {outgoing?.isSent ? (
                        <motion.p
                          className={`font-hand whitespace-pre-wrap break-words pb-10 text-[1.45rem] leading-8 text-[#2a2118] [overflow-wrap:anywhere] ${
                            justSent ? 'min-h-[11rem]' : ''
                          }`}
                          initial={justSent ? { opacity: 1 } : false}
                          animate={
                            justSent && !reduce
                              ? { opacity: [1, 0.3, 0.78] }
                              : { opacity: 0.78 }
                          }
                          transition={
                            justSent && !reduce
                              ? { duration: 2.2, times: [0, 0.55, 1], ease: 'easeInOut' }
                              : { duration: 0.2 }
                          }
                        >
                          {outgoing.content}
                        </motion.p>
                      ) : (
                        <textarea
                          className="letter-input mt-1 min-h-[11rem] w-full"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          placeholder="Leave them something warm to find under winter…"
                          maxLength={2000}
                          rows={7}
                        />
                      )}
                    </div>
                    <ScrollMoreHint
                      visible={Boolean(outgoing?.isSent) && noteCanScrollMore}
                      onClick={() => {
                        noteScrollRef.current?.scrollBy({
                          top: Math.max(noteScrollRef.current.clientHeight * 0.55, 120),
                          behavior: 'smooth',
                        })
                      }}
                    />
                  </div>

                  <div className="mt-6 shrink-0">
                    <div className="text-right">
                      <p className="font-hand text-[1.55rem] leading-tight text-[#2a2118]">
                        With a bow and no address,
                      </p>
                      <p className="font-hand mt-1 text-[1.35rem] italic text-[#8a6a3a]">
                        someone the trees won’t name
                      </p>
                    </div>

                    {outgoing?.isSent ? (
                      <motion.p
                        className="font-hand mt-6 text-center text-xl text-[#8a6a3a]"
                        initial={justSent ? { opacity: 0, y: 6 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={
                          justSent
                            ? {
                                delay: reduce ? 0.2 : 1.9,
                                duration: reduce ? 0.2 : 0.9,
                                ease: 'easeOut',
                              }
                            : { duration: 0 }
                        }
                      >
                        Gone into the night without a signature
                      </motion.p>
                    ) : null}

                    <div className="mt-8 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
                      <Button
                        variant="ghost"
                        className="!border-[#8a6a3a]/35 !text-[#3a2a1a] sm:min-w-28"
                        onClick={() => setPanel('none')}
                      >
                        Close
                      </Button>
                      {!outgoing?.isSent ? (
                        <Button
                          className="!bg-[#7a1422] sm:min-w-44"
                          loading={busy}
                          onClick={sendNote}
                        >
                          Slip it into the night
                        </Button>
                      ) : null}
                    </div>
                  </div>
                </>
              ) : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>

    </div>

  )
}
