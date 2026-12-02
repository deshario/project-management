import { useAuth } from './useAuth'

export function useCurrentUser() {
  const { user } = useAuth()
  if (!user) {
    throw new Error('useCurrentUser must be used on a signed-in page')
  }

  return user
}
