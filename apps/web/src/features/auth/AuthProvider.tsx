import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authApi } from './api/authApi'
import type { ChangePasswordInput, LoginInput } from '@shared/auth/types'
import { AuthContext, type AuthState } from '@shared/auth/AuthContext'

const GUEST: AuthState = { status: 'guest', user: null }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    status: 'loading',
    user: null,
  })

  // Restore the session from the cookie on first load.
  useEffect(() => {
    let cancelled = false
    authApi
      .me()
      .then(({ user }) => {
        if (!cancelled) {
          setState({ status: 'authenticated', user })
        }
      })
      .catch(() => {
        if (!cancelled) {
          setState(GUEST)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (input: LoginInput) => {
    const { user } = await authApi.login(input)
    setState({ status: 'authenticated', user })
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setState(GUEST)
    }
  }, [])

  const changePassword = useCallback(async (input: ChangePasswordInput) => {
    const { user } = await authApi.changePassword(input)
    setState({ status: 'authenticated', user })
  }, [])

  const value = useMemo(
    () => ({ ...state, login, logout, changePassword }),
    [state, login, logout, changePassword],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
