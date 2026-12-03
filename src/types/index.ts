export type UserRole = 'admin' | 'employee'

export interface User {
  id: string
  name: string
  username: string
  role: UserRole
  isActive: boolean
  mustChangePassword: boolean
  excludedUserIds: string[]
  createdAt?: string
  updatedAt?: string
  questionnaireComplete?: boolean
  questionnaireCompletedAt?: string | null
}

export interface EventConfig {
  id: string
  name: string
  budget: number
  exchangeDate: string | null
  questionnaireDeadline: string | null
  scheduledRevealAt: string | null
  status: 'draft' | 'active' | 'completed' | 'archived'
  drawEnabled: boolean
  assignmentsGenerated: boolean
  assignmentsConfirmed: boolean
  assignmentsLocked: boolean
  requireQuestionnaireBeforeConfirm: boolean
  revealActive: boolean
  createdAt?: string
  updatedAt?: string
}

export interface DashboardStats {
  totalEmployees: number
  activeEmployees: number
  questionnairesCompleted: number
  questionnairesIncomplete: number
  assignmentsGenerated: boolean
  assignmentsConfirmed: boolean
  assignmentCount: number
  revealedCount: number
  revealProgress: string
  drawEnabled: boolean
  revealActive: boolean
  scheduledRevealAt: string | null
  unreadMessages: number
}

export interface ActivityLog {
  id: string
  action: string
  description: string
  createdAt: string
  admin?: { id: string; name: string; username: string } | null
  previousValues?: unknown
  updatedValues?: unknown
}

export interface AssignmentRow {
  id: string
  giver: { id: string; name: string; username: string; isActive: boolean } | null
  recipient: { id: string; name: string; username: string; isActive: boolean } | null
  isRevealed: boolean
  revealedAt: string | null
}

export interface ApiErrorBody {
  success: false
  message: string
  details?: unknown
}

export interface QuestionnaireListItem {
  user: { id: string; name: string; username: string; isActive: boolean }
  questionnaire: {
    id: string
    responses: Record<string, unknown>
    currentStep: number
    isComplete: boolean
    completedAt: string | null
    updatedAt: string
  } | null
}
