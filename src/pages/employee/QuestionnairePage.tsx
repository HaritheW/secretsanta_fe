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
import {
  GIFT_CATEGORY_OPTIONS,
  GIFT_EXPERIENCE_OPTIONS,
  HOBBY_OPTIONS,
  STYLE_THEME_OPTIONS,
  type ChoiceOption,
  type GiftCategory,
  type GiftExperience,
  type HobbyInterest,
  type StyleTheme,
} from '@/utils/questionnaireOptions'

type StepKind = 'single' | 'multi' | 'style' | 'text' | 'message'

type Step = {
  kind: StepKind
  title: string
  prompt: string
  helper: string
  placeholder?: string
  encouraged?: boolean
}

const STEPS: Step[] = [
  {
    kind: 'single',
    title: 'Category',
    prompt: 'What kind of gift would make you happiest this Christmas?',
    helper: 'Helps Santa understand your preferred gift category.',
  },
  {
    kind: 'multi',
    title: 'Pastimes',
    prompt: 'What are some things you genuinely enjoy in your free time?',
    helper: 'Pick as many as fit. Helps Santa understand your hobbies.',
  },
  {
    kind: 'single',
    title: 'Experience',
    prompt: 'Which of these would you appreciate the most?',
    helper: 'Helps Santa identify the kind of gift experience you prefer.',
  },
  {
    kind: 'style',
    title: 'Style',
    prompt: 'Do you have a favourite colour, style, or theme?',
    helper: 'Helps Santa choose something that matches your taste.',
  },
  {
    kind: 'text',
    title: 'Wishlist',
    prompt: "Is there anything you've been wanting lately but haven't bought?",
    helper: "Santa's biggest clue. At least 10 characters.",
    placeholder: 'A coffee mug, wireless earbuds, a desk accessory, a book…',
  },
  {
    kind: 'text',
    title: 'Notes',
    prompt: 'Is there anything Santa should know before choosing your gift?',
    helper: 'Allergies, things you already have, brands to avoid, or other notes. At least 10 characters.',
    placeholder: 'Things I already have, dislikes, allergies, preferred brands…',
  },
  {
    kind: 'message',
    title: 'A note',
    prompt: 'A little message to my Secret Santa',
    helper: 'Optional hint, funny clue, or special request.',
    placeholder: 'Optional: a quiet hint only your Santa will understand…',
  },
]

const MIN_STYLE_OTHER = 10
const MIN_WISHLIST = 10
const MIN_SANTA_NOTES = 10

const inkIcon = 'text-[#5c4630]'
const optionBase =
  'flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left transition'
const optionIdle = 'border-[#c4a574]/55 bg-[#f7f0e6]/55 hover:border-[#8a6a3a]/70 hover:bg-[#f3ebe0]'
const optionActive = 'border-[#7a1422]/70 bg-[#7a1422]/08 shadow-[inset_0_0_0_1px_rgba(122,20,34,0.12)]'

function ChoiceButton<T extends string>({
  option,
  selected,
  disabled,
  onSelect,
}: {
  option: ChoiceOption<T>
  selected: boolean
  disabled?: boolean
  onSelect: () => void
}) {
  const Icon = option.icon
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onSelect}
      className={`${optionBase} ${selected ? optionActive : optionIdle} disabled:opacity-60`}
    >
      <Icon size={18} strokeWidth={1.75} className={`mt-0.5 shrink-0 ${inkIcon}`} />
      <span className="min-w-0 flex-1 break-words text-sm leading-snug text-[#2c2118]">
        {option.label}
      </span>
    </button>
  )
}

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
  const [giftCategory, setGiftCategory] = useState<GiftCategory | ''>('')
  const [hobbiesInterests, setHobbiesInterests] = useState<HobbyInterest[]>([])
  const [giftExperience, setGiftExperience] = useState<GiftExperience | ''>('')
  const [styleTheme, setStyleTheme] = useState<StyleTheme | ''>('')
  const [styleThemeOther, setStyleThemeOther] = useState('')
  const [wishlist, setWishlist] = useState('')
  const [santaNotes, setSantaNotes] = useState('')
  const [optionalMessage, setOptionalMessage] = useState('')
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
        setGiftCategory((r.giftCategory as GiftCategory | '') || '')
        setHobbiesInterests(Array.isArray(r.hobbiesInterests) ? r.hobbiesInterests : [])
        setGiftExperience((r.giftExperience as GiftExperience | '') || '')
        setStyleTheme((r.styleTheme as StyleTheme | '') || '')
        setStyleThemeOther(r.styleThemeOther || '')
        setWishlist(r.wishlist || '')
        setSantaNotes(r.santaNotes || '')
        setOptionalMessage(r.optionalMessage || '')
        setEditable(data.editable)
        if (data.questionnaire.isComplete) {
          navigate('/app', { replace: true })
          return
        }
        const step = Math.min(
          Math.max((data.questionnaire.currentStep || 1) - 1, 0),
          STEPS.length - 1,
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

  const step = STEPS[index]
  const progress = ((index + 1) / STEPS.length) * 100
  const isLast = index === STEPS.length - 1

  const buildResponses = (): QuestionnaireResponses => ({
    giftCategory,
    hobbiesInterests,
    giftExperience,
    styleTheme,
    styleThemeOther: styleTheme === 'other' ? styleThemeOther.trim() : '',
    wishlist: wishlist.trim(),
    santaNotes: santaNotes.trim(),
    optionalMessage: optionalMessage.trim(),
  })

  const stepError = (): string | null => {
    if (index === 0 && !giftCategory) return 'Pick a gift category to continue.'
    if (index === 1 && hobbiesInterests.length === 0) {
      return 'Pick at least one pastime to continue.'
    }
    if (index === 2 && !giftExperience) return 'Pick a gift experience to continue.'
    if (index === 3) {
      if (!styleTheme) return 'Pick a style or theme to continue.'
      if (styleTheme === 'other' && styleThemeOther.trim().length < MIN_STYLE_OTHER) {
        return `Describe your style in at least ${MIN_STYLE_OTHER} characters.`
      }
    }
    if (index === 4 && wishlist.trim().length < MIN_WISHLIST) {
      return `Add a wishlist clue of at least ${MIN_WISHLIST} characters.`
    }
    if (index === 5 && santaNotes.trim().length < MIN_SANTA_NOTES) {
      return `Add notes for Santa of at least ${MIN_SANTA_NOTES} characters.`
    }
    return null
  }

  const toggleHobby = (value: HobbyInterest) => {
    setHobbiesInterests((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value],
    )
  }

  const persistAndContinue = async () => {
    if (!editable) return
    const invalid = stepError()
    if (invalid) {
      setError(invalid)
      return
    }
    setSaving(true)
    setError(null)
    try {
      const responses = buildResponses()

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
          currentStep: STEPS.length,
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
    if (index > 0) {
      setError(null)
      setIndex((i) => i - 1)
    }
  }

  if (loading) {
    return (
      <div className="relative flex h-full items-center justify-center">
        <LoadingScreen label="Finding a quiet clearing…" />
      </div>
    )
  }

  if (ceremony) {
    return (
      <div className="relative flex h-full min-h-0 items-center justify-center overflow-hidden px-4">
        {!ceremonyPlay ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center">
            <LoadingScreen label="Preparing the seal…" />
          </div>
        ) : null}
        <div
          className={ceremonyPlay ? 'w-full max-w-lg' : 'pointer-events-none absolute inset-0 opacity-0'}
          aria-hidden={!ceremonyPlay}
        >
          <LetterSealedCeremony
            key={ceremonyPlay ? 'play' : 'warm'}
            play={ceremonyPlay}
            onReady={onCeremonyReady}
            onDone={goToExperience}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full min-h-0 overflow-hidden px-1 sm:px-2">
      <div className="mx-auto grid h-full min-h-0 w-full max-w-lg grid-rows-[auto_auto_minmax(0,1fr)] gap-2 py-1 md:gap-3 md:py-2">
        <div className="text-center drop-shadow-[0_4px_18px_rgba(0,0,0,0.75)]">
          <p className="text-[11px] uppercase tracking-[0.28em] text-gold-soft">
            Welcome{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
          </p>
          <h1 className="mt-1 font-display text-2xl text-cream md:text-3xl">
            Help Santa find your gift
          </h1>
          <p className="mt-1 hidden text-sm text-mist sm:block">
            Six quiet clues, then an optional note. Leave just enough for a good guess.
          </p>
          {error ? (
            <div className="mt-2 text-left">
              <Alert tone="error">{error}</Alert>
            </div>
          ) : null}
        </div>

        <div className="mx-auto h-1 w-full max-w-xs overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-gold to-gold-soft"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.35 }}
          />
        </div>

        <div className="parchment-card relative flex h-full min-h-0 flex-col !overflow-hidden px-4 py-4 md:px-7 md:py-6">
          <HollySprig className="pointer-events-none absolute -top-3 -right-2 z-10 h-12 w-12 opacity-90" />

          <div className="shrink-0 pr-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8a6a3a]">
              Card {index + 1} of {STEPS.length} · {step.title}
            </p>
            <h2 className="mt-2 font-display text-[1.65rem] leading-snug text-[#2c2118] md:text-[1.9rem]">
              {step.prompt}
            </h2>
            <p className="mt-1 text-sm text-[#5c4630]/90">{step.helper}</p>
            {step.encouraged ? (
              <p className="mt-1 text-xs tracking-wide text-[#8a6a3a]">
                Highly encouraged, even a short clue helps.
              </p>
            ) : null}
          </div>

          <div
            className={
              index >= 4
                ? 'relative mt-3 min-h-0 flex-1 overflow-hidden'
                : 'mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1 [-webkit-overflow-scrolling:touch]'
            }
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={step.title + index}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className={
                  index >= 4
                    ? 'absolute inset-0 flex flex-col gap-2'
                    : 'space-y-2'
                }
              >
                {index === 0
                  ? GIFT_CATEGORY_OPTIONS.map((option) => (
                      <ChoiceButton
                        key={option.value}
                        option={option}
                        selected={giftCategory === option.value}
                        disabled={!editable || saving}
                        onSelect={() => setGiftCategory(option.value)}
                      />
                    ))
                  : null}

                {index === 1
                  ? HOBBY_OPTIONS.map((option) => (
                      <ChoiceButton
                        key={option.value}
                        option={option}
                        selected={hobbiesInterests.includes(option.value)}
                        disabled={!editable || saving}
                        onSelect={() => toggleHobby(option.value)}
                      />
                    ))
                  : null}

                {index === 2
                  ? GIFT_EXPERIENCE_OPTIONS.map((option) => (
                      <ChoiceButton
                        key={option.value}
                        option={option}
                        selected={giftExperience === option.value}
                        disabled={!editable || saving}
                        onSelect={() => setGiftExperience(option.value)}
                      />
                    ))
                  : null}

                {index === 3 ? (
                  <>
                    {STYLE_THEME_OPTIONS.map((option) => (
                      <ChoiceButton
                        key={option.value}
                        option={option}
                        selected={styleTheme === option.value}
                        disabled={!editable || saving}
                        onSelect={() => setStyleTheme(option.value)}
                      />
                    ))}
                    {styleTheme === 'other' ? (
                      <>
                        <input
                          className="parchment-input mt-2 w-full"
                          disabled={!editable || saving}
                          placeholder="Tell Santa what style you mean…"
                          value={styleThemeOther}
                          onChange={(e) => setStyleThemeOther(e.target.value)}
                        />
                        <p className="text-xs text-[#8a6a3a]">
                          {styleThemeOther.trim().length}/{MIN_STYLE_OTHER} minimum
                        </p>
                      </>
                    ) : null}
                  </>
                ) : null}

                {index === 4 ? (
                  <>
                    <textarea
                      className="parchment-input min-h-0 w-full flex-1 resize-none"
                      disabled={!editable || saving}
                      placeholder={step.placeholder}
                      value={wishlist}
                      onChange={(e) => setWishlist(e.target.value)}
                    />
                    <p className="shrink-0 text-xs text-[#8a6a3a]">
                      {wishlist.trim().length}/{MIN_WISHLIST} minimum
                    </p>
                  </>
                ) : null}

                {index === 5 ? (
                  <>
                    <textarea
                      className="parchment-input min-h-0 w-full flex-1 resize-none"
                      disabled={!editable || saving}
                      placeholder={step.placeholder}
                      value={santaNotes}
                      onChange={(e) => setSantaNotes(e.target.value)}
                    />
                    <p className="shrink-0 text-xs text-[#8a6a3a]">
                      {santaNotes.trim().length}/{MIN_SANTA_NOTES} minimum
                    </p>
                  </>
                ) : null}

                {index === 6 ? (
                  <textarea
                    className="parchment-input min-h-0 w-full flex-1 resize-none"
                    disabled={!editable || saving}
                    placeholder={step.placeholder}
                    value={optionalMessage}
                    onChange={(e) => setOptionalMessage(e.target.value)}
                  />
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-3 flex shrink-0 items-center justify-between gap-3 pt-1">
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
        </div>
      </div>
    </div>
  )
}
