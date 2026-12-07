import axios, { type AxiosError } from 'axios'
import type { ApiErrorBody } from '@/types'

const baseURL = import.meta.env.VITE_API_URL || '/api'

export const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
  },
})

export function getErrorMessage(error: unknown, fallback = 'Something went wrong') {
  const axiosError = error as AxiosError<ApiErrorBody>
  return axiosError.response?.data?.message || axiosError.message || fallback
}

export function getErrorDetails(error: unknown) {
  const axiosError = error as AxiosError<ApiErrorBody>
  return axiosError.response?.data?.details
}
