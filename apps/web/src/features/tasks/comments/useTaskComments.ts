import { useEffect, useState } from 'react'
import { errorMessage } from '@shared/api/errorMessage'
import { commentsApi } from './commentsApi'
import type { Comment } from './types'

export function useTaskComments(taskId: string) {
  const [comments, setComments] = useState<Comment[] | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    commentsApi
      .listByTask(taskId)
      .then((result) => {
        if (!cancelled) {
          setComments(result.comments)
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(errorMessage(err))
        }
      })

    return () => {
      cancelled = true
    }
  }, [taskId])

  return { comments, setComments, error }
}
