import { createContext } from 'react'
import type { ChangePasswordInput, LoginInput, User } from './types'

export type AuthState =
  | { status: 'loading'; user: null }
  | { status: 'authenticated'; user: User }
  | { status: 'guest'; user: null }

type AuthContextValue = AuthState & {
  login(input: LoginInput): Promise<void>
  logout(): Promise<void>
  changePassword(input: ChangePasswordInput): Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
