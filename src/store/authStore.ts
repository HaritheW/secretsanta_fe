import { create } from 'zustand'
import type { User } from '@/types'
import * as authService from '@/services/authService'
import { getErrorMessage } from '@/services/api'

interface AuthState {
  user: User | null
  loading: boolean
  initialized: boolean
  error: string | null
  initialize: () => Promise<void>
  login: (username: string, password: string) => Promise<User>
  logout: () => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<User>
  clearError: () => void
  setUser: (user: User | null) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  initialized: false,
  error: null,

  initialize: async () => {
    set({ loading: true, error: null })
    try {
      const user = await authService.fetchMe()
      set({ user, initialized: true, loading: false })
    } catch {
      set({ user: null, initialized: true, loading: false })
    }
  },

  login: async (username, password) => {
    set({ loading: true, error: null })
    try {
      const user = await authService.login(username, password)
      set({ user, loading: false })
      return user
    } catch (error) {
      const message = getErrorMessage(error, 'Login failed')
      set({ loading: false, error: message })
      throw error
    }
  },

  logout: async () => {
    try {
      await authService.logout()
    } finally {
      set({ user: null })
    }
  },

  changePassword: async (currentPassword, newPassword) => {
    set({ loading: true, error: null })
    try {
      const user = await authService.changePassword(currentPassword, newPassword)
      set({ user, loading: false })
      return user
    } catch (error) {
      const message = getErrorMessage(error, 'Could not change password')
      set({ loading: false, error: message })
      throw error
    }
  },

  clearError: () => set({ error: null }),
  setUser: (user) => set({ user }),
}))
