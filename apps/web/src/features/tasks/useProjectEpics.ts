import { useEffect, useState } from 'react'
import { tasksApi } from './api/tasksApi'
import type { Epic } from './api/types'

export function useProjectEpics(projectId: string) {
  const [epics, setEpics] = useState<Epic[]>([])

  useEffect(() => {
    let cancelled = false
    tasksApi
      .epics(projectId)
      .then((result) => {
        if (!cancelled) {
          setEpics(result.epics)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setEpics([])
        }
      })

    return () => {
      cancelled = true
    }
  }, [projectId])

  return { epics, setEpics }
}
