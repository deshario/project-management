import { useEffect, useState } from 'react'
import { tasksApi } from './api/tasksApi'
import type { TaskList } from './api/types'

export function useProjectLists(projectId: string) {
  const [lists, setLists] = useState<TaskList[] | null>(null)

  useEffect(() => {
    let cancelled = false
    tasksApi
      .lists(projectId)
      .then((result) => {
        if (!cancelled) {
          setLists(result.lists)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLists([])
        }
      })

    return () => {
      cancelled = true
    }
  }, [projectId])

  return { lists, setLists }
}
