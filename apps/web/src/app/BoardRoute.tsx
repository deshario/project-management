import { useAuth } from '@features/auth/useAuth'
import { BoardPage } from '@features/tasks/board/BoardPage'

export function BoardRoute() {
  const { user } = useAuth()

  if (!user) {
    return null
  }

  return <BoardPage currentUserId={user.id} />
}
