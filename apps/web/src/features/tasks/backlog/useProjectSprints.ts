import { useEffect, useState } from 'react'
import { tasksApi } from '../api/tasksApi'
import type { Sprint } from '../api/types'

export function useProjectSprints(projectId: string) {
  const [sprints, setSprints] = useState<Sprint[] | null>(null)

  useEffect(() => {
    let cancelled = false
    tasksApi
      .sprints(projectId)
      .then((result) => {
        if (!cancelled) {
          setSprints(result.sprints)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setSprints([])
        }
      })

    return () => {
      cancelled = true
    }
  }, [projectId])

  return { sprints, setSprints }
}
