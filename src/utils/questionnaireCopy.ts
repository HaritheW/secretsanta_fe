import type { QuestionnaireResponses } from '@/services/employeeService'

export const STEPS = [
  {
    id: 1,
    title: 'Preferences',
    blurb: 'Colours, flavours, and how you spend quiet hours.',
  },
  {
    id: 2,
    title: 'Interests',
    blurb: 'What holds your attention, so a gift can meet you there.',
  },
  {
    id: 3,
    title: 'Gifts',
    blurb: 'What delights you, and what to leave on the shelf.',
  },
  {
    id: 4,
    title: 'A note',
    blurb: 'Anything your Secret Santa should know.',
  },
] as const

export const GIFT_STYLES = [
  { value: 'practical', label: 'Practical' },
  { value: 'decorative', label: 'Decorative' },
  { value: 'entertaining', label: 'Entertaining' },
  { value: 'personalized', label: 'Personalized' },
] as const

export const FIELD_LABELS: Record<keyof QuestionnaireResponses, string> = {
  favouriteColours: 'Favourite colours',
  favouriteSnacks: 'Favourite snacks & treats',
  favouriteDrinksFood: 'Favourite drinks & food',
  hobbies: 'Hobbies & activities',
  booksReading: 'Books & reading',
  technologyGadgets: 'Technology & gadgets',
  gaming: 'Gaming',
  sportsFitness: 'Sports & fitness',
  musicMovies: 'Music & movies',
  artCreativity: 'Art & creativity',
  travel: 'Travel',
  otherInterests: 'Other interests',
  preferredGiftTypes: 'Preferred gift types',
  giftsWouldEnjoy: 'Gifts you would enjoy',
  giftsPreferNot: 'Prefer not to receive',
  giftStyle: 'Gift style',
  specificGiftIdeas: 'Specific gift ideas',
  additionalInfo: 'Anything else to know',
  specialPreferences: 'Special preferences',
  optionalMessage: 'Optional personal note',
}

export function formatResponseValue(value: unknown): string {
  if (Array.isArray(value)) return value.filter(Boolean).join(', ') || '—'
  if (typeof value === 'string') return value.trim() || '—'
  return '—'
}
