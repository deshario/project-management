import { useAuth } from '@features/auth/useAuth'
import { BacklogPage } from '@features/tasks/backlog/BacklogPage'

export function BacklogRoute() {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  return <BacklogPage currentUserId={user.id} />
}
