import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { HollySprig } from '@/assets/illustrations/HollySprig'
import { LetterSealedCeremony } from '@/components/LetterSealedCeremony'
import { Alert, Button, LoadingScreen } from '@/components/ui'
import * as employeeService from '@/services/employeeService'
import type { QuestionnaireResponses } from '@/services/employeeService'
import { getErrorMessage } from '@/services/api'
import { useAuthStore } from '@/store/authStore'

const CARDS: {
  key: keyof QuestionnaireResponses
  title: string
  prompt: string
  placeholder: string
}[] = [
  {
    key: 'favouriteColours',
    title: 'Colours',
    prompt: 'Which colours feel like you?',
    placeholder: 'Deep green, cream, soft gold…',
  },
  {
    key: 'favouriteSnacks',
    title: 'Treats',
    prompt: 'Favourite snacks or sweets?',
    placeholder: 'Dark chocolate, salted almonds…',
  },
  {
    key: 'hobbies',
    title: 'Pastimes',
    prompt: 'How do you like to spend free time?',
    placeholder: 'Reading, long walks, cooking…',
  },
  {
    key: 'giftsWouldEnjoy',
    title: 'Delight',
    prompt: 'What kind of gift would make you smile?',
    placeholder: 'A good candle, a book, something handmade…',
  },
  {
    key: 'giftsPreferNot',
    title: 'Pass',
    prompt: 'Anything you would rather not receive?',
    placeholder: 'Scented lotions, novelty mugs…',
  },
  {
    key: 'optionalMessage',
    title: 'A note',
    prompt: 'Anything else your Secret Santa should know?',
    placeholder: 'Optional: sizes, allergies, little wishes…',
  },
]

export function QuestionnairePage() {
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const user = useAuthStore((s) => s.user)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [index, setIndex] = useState(0)
  const [editable, setEditable] = useState(true)
  const [ceremony, setCeremony] = useState(false)
  const [ceremonyPlay, setCeremonyPlay] = useState(false)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const animReadyRef = useRef(false)
  const submitDoneRef = useRef(false)

  const tryStartCeremony = useCallback(() => {
    if (animReadyRef.current && submitDoneRef.current) {
      setCeremonyPlay(true)
    }
  }, [])

  const onCeremonyReady = useCallback(() => {
    animReadyRef.current = true
    tryStartCeremony()
  }, [tryStartCeremony])

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const data = await employeeService.getMyQuestionnaire()
        if (!alive) return
        const r = data.questionnaire.responses || {}
        const seeded: Record<string, string> = {}
        for (const card of CARDS) {
          const value = r[card.key]
          seeded[card.key] = typeof value === 'string' ? value : ''
        }
        setAnswers(seeded)
        setEditable(data.editable)
        if (data.questionnaire.isComplete) {

          navigate('/app', { replace: true })
          return
        }
        const step = Math.min(
          Math.max((data.questionnaire.currentStep || 1) - 1, 0),
          CARDS.length - 1,
        )
        setIndex(step)
      } catch (err) {
        if (alive) setError(getErrorMessage(err))
      } finally {
        if (alive) setLoading(false)
      }
    })()
    return () => {
      alive = false
    }
  }, [navigate])

  const goToExperience = useCallback(() => {
    navigate('/app', { replace: true })
  }, [navigate])

  const card = CARDS[index]
  const progress = ((index + 1) / CARDS.length) * 100
  const isLast = index === CARDS.length - 1

  const persistAndContinue = async () => {
    if (!editable) return
    setSaving(true)
    setError(null)
    try {
      const responses: QuestionnaireResponses = {
        favouriteColours: answers.favouriteColours || '',
        favouriteSnacks: answers.favouriteSnacks || '',
        hobbies: answers.hobbies || '',
        giftsWouldEnjoy: answers.giftsWouldEnjoy || '',
        giftsPreferNot: answers.giftsPreferNot || '',
        optionalMessage: answers.optionalMessage || '',
      }

      if (!isLast) {
        await employeeService.updateMyQuestionnaire({
          responses,
          currentStep: index + 2,
        })
        setIndex((i) => i + 1)
        setSaving(false)
      } else {

        animReadyRef.current = false
        submitDoneRef.current = false
        setCeremonyPlay(false)
        setCeremony(true)

        await employeeService.updateMyQuestionnaire({
          responses,
          currentStep: CARDS.length,
          markComplete: true,
        })
        submitDoneRef.current = true
        tryStartCeremony()
        setSaving(false)
      }
    } catch (err) {
      setError(getErrorMessage(err))
      setCeremony(false)
      setCeremonyPlay(false)
      setSaving(false)
    }
  }

  const goBack = () => {
    if (index > 0) setIndex((i) => i - 1)
  }

  if (loading) {
    return (
      <div className="relative flex h-full items-center justify-center">
        <LoadingScreen label="Finding a quiet clearing…" />
      </div>

    )
  }

  return (
    <div className="relative -mx-4 h-full overflow-hidden px-4 md:-mx-6">
      <div className="relative z-10 mx-auto flex h-full max-w-lg flex-col items-center justify-center py-4">
        <AnimatePresence mode="wait">
          {ceremony ? (
            <motion.div
              key="ceremony"
              className="relative w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {!ceremonyPlay ? (
                <div className="absolute inset-0 z-10 flex items-center justify-center">
                  <LoadingScreen label="Preparing the seal…" />
                </div>

              ) : null}

              <div
                className={
                  ceremonyPlay
                    ? ''
                    : 'pointer-events-none absolute inset-0 opacity-0'
                }
                aria-hidden={!ceremonyPlay}
              >
                <LetterSealedCeremony
                  key={ceremonyPlay ? 'play' : 'warm'}
                  play={ceremonyPlay}
                  onReady={onCeremonyReady}
                  onDone={goToExperience}
                />
              </div>

            </motion.div>

          ) : (
            <motion.div
              key="flow"
              className="w-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: reduce ? 0.2 : 0.35 }}
            >
              <div className="mb-6 text-center drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)]">
                <p className="text-[11px] uppercase tracking-[0.28em] text-gold-soft">
                  Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
                </p>

                <h1 className="mt-2 font-display text-3xl text-cream md:text-4xl">
                  A few quiet questions
                </h1>

                <p className="mt-2 text-sm text-mist">
                  Leave breadcrumbs only your Santa will find. The forest keeps the rest.
                </p>

              </div>

              <div className="mb-5 mx-auto h-1 w-full max-w-xs overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-gold to-gold-soft"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.35 }}
                />
              </div>

              {error ? (
                <div className="mb-4 w-full">
                  <Alert tone="error">{error}</Alert>

                </div>

              ) : null}

              <AnimatePresence mode="wait">
                <motion.div
                  key={card.key}
                  initial={{ opacity: 0, y: 18, rotate: -1.2 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  exit={{ opacity: 0, y: -12, rotate: 1.2 }}
                  transition={{ duration: 0.35 }}
                  className="parchment-card relative w-full px-6 py-8 md:px-8 md:py-10"
                >
                  <HollySprig className="absolute -top-3 -right-2 h-12 w-12 opacity-90" />
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8a6a3a]">
                    Card {index + 1} of {CARDS.length} · {card.title}
                  </p>

                  <h2 className="mt-3 font-display text-3xl leading-snug text-[#2c2118] md:text-4xl">
                    {card.prompt}
                  </h2>

                  <textarea
                    className="parchment-input mt-6 min-h-32 w-full resize-none"
                    disabled={!editable || saving}
                    placeholder={card.placeholder}
                    value={answers[card.key] || ''}
                    onChange={(e) =>
                      setAnswers((prev) => ({ ...prev, [card.key]: e.target.value }))
                    }
                  />

                  <div className="mt-7 flex items-center justify-between gap-3">
                    <Button
                      variant="ghost"
                      className="!border-[#8a6a3a]/40 !text-[#3a2a1a] hover:!bg-[#3a2a1a]/5"
                      disabled={index === 0 || saving}
                      onClick={goBack}
                    >
                      Back
                    </Button>

                    <Button
                      className="!bg-[#7a1422] !shadow-[0_8px_24px_rgba(122,20,34,0.35)]"
                      loading={saving}
                      disabled={!editable}
                      onClick={persistAndContinue}
                    >
                      {isLast ? 'Seal the letter' : 'Next card'}
                    </Button>

                  </div>

                </motion.div>

              </AnimatePresence>

            </motion.div>

          )}
        </AnimatePresence>

      </div>

    </div>

  )
}
