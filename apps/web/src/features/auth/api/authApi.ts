import { request } from '@shared/api/request'
import type { AuthApi } from './types'

export const authApi: AuthApi = {
  register: (input) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(input) }),
  login: (input) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(input) }),
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),
  changePassword: (input) =>
    request('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(input),
    }),
}
