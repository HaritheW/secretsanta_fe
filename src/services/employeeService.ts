import { api } from './api'
import type { EventConfig } from '@/types'
import type {
  GiftCategory,
  GiftExperience,
  HobbyInterest,
  StyleTheme,
} from '@/utils/questionnaireOptions'

export interface QuestionnaireResponses {
  giftCategory?: GiftCategory | ''
  hobbiesInterests?: HobbyInterest[]
  giftExperience?: GiftExperience | ''
  styleTheme?: StyleTheme | ''
  styleThemeOther?: string
  wishlist?: string
  santaNotes?: string
  optionalMessage?: string
}

export interface QuestionnaireDoc {
  _id?: string
  id?: string
  responses: QuestionnaireResponses
  currentStep: number
  isComplete: boolean
  completedAt?: string | null
  updatedAt?: string
}

export interface AssignmentStatus {
  event: EventConfig
  revealActive: boolean
  hasAssignment: boolean
  isRevealed: boolean
  revealedAt: string | null
  recipient: { id: string; name: string } | null
}

export interface AnonymousMessage {
  id: string
  content: string
  isSent?: boolean
  isRead: boolean
  readAt?: string | null
  sentAt?: string | null
}

export async function getMyQuestionnaire() {
  const { data } = await api.get<{
    success: true
    data: { questionnaire: QuestionnaireDoc; event: EventConfig; editable: boolean }
  }>('/questionnaires/me')
  return data.data
}

export async function updateMyQuestionnaire(payload: {
  responses?: QuestionnaireResponses
  currentStep?: number
  markComplete?: boolean
}) {
  const { data } = await api.put<{
    success: true
    data: { questionnaire: QuestionnaireDoc }
  }>('/questionnaires/me', payload)
  return data.data.questionnaire
}

export async function getAssignmentStatus() {
  const { data } = await api.get<{ success: true; data: AssignmentStatus }>('/assignments/me')
  return data.data
}

export async function revealAssignment() {
  const { data } = await api.post<{
    success: true
    data: {
      isRevealed: boolean
      revealedAt: string
      recipient: { id: string; name: string }
    }
  }>('/assignments/me/reveal')
  return data.data
}

export async function getRecipientQuestionnaire() {
  const { data } = await api.get<{
    success: true
    data: {
      recipient: { id: string; name: string }
      questionnaire: {
        responses: QuestionnaireResponses
        isComplete: boolean
        completedAt: string | null
      } | null
    }
  }>('/users/me/recipient-questionnaire')
  return data.data
}

export async function getOutgoingMessage() {
  const { data } = await api.get<{
    success: true
    data: { message: AnonymousMessage | null }
  }>('/messages/outgoing')
  return data.data.message
}

export async function upsertMessage(content: string, send = false) {
  const { data } = await api.post<{
    success: true
    data: { message: AnonymousMessage }
  }>('/messages', { content, send })
  return data.data.message
}

export async function getReceivedMessages() {
  const { data } = await api.get<{
    success: true
    data: { messages: AnonymousMessage[]; unreadCount: number }
  }>('/messages/received')
  return data.data
}

export async function markMessageRead(id: string) {
  const { data } = await api.patch<{
    success: true
    data: { message: AnonymousMessage }
  }>(`/messages/${id}/read`)
  return data.data.message
}
