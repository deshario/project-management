import { Navigate, Outlet, useLocation } from 'react-router'
import { FullPageLoader } from '@shared/components/FullPageLoader'
import type { LoginLocationState } from './LoginPage'
import { useAuth } from '@shared/auth/useAuth'

export function RequireAuth() {
  const { status } = useAuth()
  const { pathname, search, hash } = useLocation()

  if (status === 'loading') {
    return <FullPageLoader />
  }
  if (status === 'guest') {
    const state: LoginLocationState = { from: pathname + search + hash }

    return <Navigate to="/login" state={state} replace />
  }

  return <Outlet />
}

export function GuestOnly() {
  const { status } = useAuth()
  const location = useLocation()
  const { from } = (location.state ?? {}) as LoginLocationState

  if (status === 'loading') {
    return <FullPageLoader />
  }
  if (status === 'authenticated') {
    return <Navigate to={from ?? '/projects'} replace />
  }

  return <Outlet />
}
