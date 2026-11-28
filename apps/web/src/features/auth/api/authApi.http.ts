import { ApiError } from '@shared/api/ApiError'
import type { AuthApi } from './types'

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api/auth${path}`, {
    ...init,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...init.headers },
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new ApiError(
      res.status,
      body.error?.code ?? 'UNKNOWN_ERROR',
      body.error?.message ?? 'Something went wrong',
    )
  }
  return body as T
}

export const httpAuthApi: AuthApi = {
  register: (input) =>
    request('/register', { method: 'POST', body: JSON.stringify(input) }),
  login: (input) =>
    request('/login', { method: 'POST', body: JSON.stringify(input) }),
  me: () => request('/me'),
  logout: () => request('/logout', { method: 'POST' }),
  changePassword: (input) =>
    request('/change-password', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
}
