import type { QuestionnaireResponses } from '@/services/employeeService'
import { OPTION_LABELS } from '@/utils/questionnaireOptions'

export const DISPLAY_KEYS: (keyof QuestionnaireResponses)[] = [
  'giftCategory',
  'hobbiesInterests',
  'giftExperience',
  'styleTheme',
  'styleThemeOther',
  'wishlist',
  'santaNotes',
  'optionalMessage',
]

export const FIELD_LABELS: Record<keyof QuestionnaireResponses, string> = {
  giftCategory: 'Preferred gift category',
  hobbiesInterests: 'Hobbies & interests',
  giftExperience: 'Gift experience',
  styleTheme: 'Style & theme',
  styleThemeOther: 'Style details',
  wishlist: 'Wishlist / desired items',
  santaNotes: 'Notes for Santa',
  optionalMessage: 'Message to Secret Santa',
}

export function formatResponseValue(key: keyof QuestionnaireResponses, value: unknown): string {
  if (Array.isArray(value)) {
    const labels = value
      .filter(Boolean)
      .map((item) => OPTION_LABELS[String(item)] || String(item))
    return labels.join(', ') || '—'
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return '—'
    if (key === 'giftCategory' || key === 'giftExperience' || key === 'styleTheme') {
      return OPTION_LABELS[trimmed] || trimmed
    }
    return trimmed
  }
  return '—'
}

export function hasResponseValue(value: unknown): boolean {
  if (Array.isArray(value)) return value.some(Boolean)
  if (typeof value === 'string') return value.trim().length > 0
  return false
}
