import { api } from './api'
import type { User } from '@/types'

export async function login(username: string, password: string) {
  const { data } = await api.post<{ success: true; data: { user: User } }>('/auth/login', {
    username,
    password,
  })
  return data.data.user
}

export async function logout() {
  await api.post('/auth/logout')
}

export async function fetchMe() {
  const { data } = await api.get<{ success: true; data: { user: User } }>('/auth/me')
  return data.data.user
}

export async function changePassword(currentPassword: string, newPassword: string) {
  const { data } = await api.post<{ success: true; data: { user: User } }>(
    '/auth/change-password',
    { currentPassword, newPassword }
  )
  return data.data.user
}
