import { api } from './api'
import type {
  ActivityLog,
  AssignmentRow,
  DashboardStats,
  EventConfig,
  QuestionnaireListItem,
  User,
} from '@/types'

export async function getDashboard() {
  const { data } = await api.get<{
    success: true
    data: {
      event: EventConfig
      stats: DashboardStats
      recentActivity: ActivityLog[]
    }
  }>('/admin/dashboard')
  return data.data
}

export async function getUsers() {
  const { data } = await api.get<{ success: true; data: { users: User[] } }>('/admin/users')
  return data.data.users
}

export async function createUser(payload: {
  name: string
  username?: string
  temporaryPassword?: string
}) {
  const { data } = await api.post<{
    success: true
    data: { user: User; temporaryPassword: string }
  }>('/admin/users', payload)
  return data.data
}

export async function bulkCreateUsers(
  employees: { name: string; username?: string; temporaryPassword?: string }[]
) {
  const { data } = await api.post<{
    success: true
    data: { created: { user: User; temporaryPassword: string }[] }
  }>('/admin/users/bulk', { employees })
  return data.data.created
}

export async function updateUser(id: string, payload: { name?: string; username?: string }) {
  const { data } = await api.put<{ success: true; data: { user: User } }>(
    `/admin/users/${id}`,
    payload
  )
  return data.data.user
}

export async function updateUserStatus(id: string, isActive: boolean) {
  const { data } = await api.patch<{ success: true; data: { user: User } }>(
    `/admin/users/${id}/status`,
    { isActive }
  )
  return data.data.user
}

export async function resetPassword(id: string) {
  const { data } = await api.post<{
    success: true
    data: { user: User; temporaryPassword: string }
  }>(`/admin/users/${id}/reset-password`)
  return data.data
}

export async function updateExclusions(
  id: string,
  excludedUserIds: string[],
  mutual = false
) {
  const { data } = await api.put<{
    success: true
    data: {
      user: User
      feasibility: { feasible: boolean; message: string }
    }
  }>(`/admin/users/${id}/exclusions`, { excludedUserIds, mutual })
  return data.data
}

export async function updateEvent(payload: Partial<EventConfig>) {
  const { data } = await api.put<{ success: true; data: { event: EventConfig } }>(
    '/admin/event',
    payload
  )
  return data.data.event
}

export async function getAssignments() {
  const { data } = await api.get<{
    success: true
    data: {
      event: EventConfig
      assignments: AssignmentRow[]
      feasibility: { feasible: boolean; message: string }
    }
  }>('/admin/assignments')
  return data.data
}

export async function generateAssignments(payload?: { force?: boolean }) {
  const { data } = await api.post<{
    success: true
    data: { event: EventConfig; assignments: AssignmentRow[] }
  }>('/admin/assignments/generate', payload || {})
  return data.data
}

export async function overrideAssignment(payload: {
  giverId: string
  recipientId: string
  confirmRevealedChange?: boolean
  previewOnly?: boolean
}) {
  const { data } = await api.put<{ success: true; data: unknown }>(
    '/admin/assignments/override',
    payload
  )
  return data.data
}

export async function confirmAssignments() {
  const { data } = await api.post<{ success: true; data: { event: EventConfig } }>(
    '/admin/assignments/confirm',
    {}
  )
  return data.data.event
}

export async function enableDraw() {
  const { data } = await api.post<{ success: true; data: { event: EventConfig } }>(
    '/admin/draw/enable'
  )
  return data.data.event
}

export async function disableDraw() {
  const { data } = await api.post<{ success: true; data: { event: EventConfig } }>(
    '/admin/draw/disable'
  )
  return data.data.event
}

export async function scheduleDraw(scheduledRevealAt: string) {
  const { data } = await api.post<{ success: true; data: { event: EventConfig } }>(
    '/admin/draw/schedule',
    { scheduledRevealAt }
  )
  return data.data.event
}

export async function resetEvent(options: {
  deleteQuestionnaires?: boolean
  deleteEmployees?: boolean
  deleteActivityLogs?: boolean
} = {}) {
  const { data } = await api.post<{ success: true; data: { event: EventConfig } }>(
    '/admin/event/reset',
    {
      confirmation: 'RESET',
      deleteQuestionnaires: Boolean(options.deleteQuestionnaires),
      deleteEmployees: Boolean(options.deleteEmployees),
      deleteActivityLogs: Boolean(options.deleteActivityLogs),
    }
  )
  return data.data.event
}

export async function getQuestionnaires() {
  const { data } = await api.get<{
    success: true
    data: {
      items: QuestionnaireListItem[]
      stats: {
        totalEmployees: number
        activeEmployees: number
        completed: number
        incomplete: number
      }
      event: EventConfig
    }
  }>('/admin/questionnaires')
  return data.data
}

export async function getActivityLogs(limit = 100) {
  const { data } = await api.get<{ success: true; data: { logs: ActivityLog[] } }>(
    '/admin/activity-logs',
    { params: { limit } }
  )
  return data.data.logs
}
