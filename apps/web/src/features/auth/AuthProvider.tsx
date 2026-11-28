import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { authApi } from './api/authApi'
import type { LoginInput } from './api/types'
import { AuthContext, type AuthState } from './AuthContext'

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
        if (!cancelled) setState({ status: 'authenticated', user })
      })
      .catch(() => {
        if (!cancelled) setState(GUEST)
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

  const value = useMemo(
    () => ({ ...state, login, logout }),
    [state, login, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
