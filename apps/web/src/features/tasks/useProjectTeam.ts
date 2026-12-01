import { useEffect, useState } from 'react'
import { tasksApi } from './api/tasksApi'
import type { UserRef } from './api/types'

interface ProjectTeam {
  ownerId: string | null
  members: UserRef[]
}

export function useProjectTeam(projectId: string) {
  const [team, setTeam] = useState<ProjectTeam>({ ownerId: null, members: [] })

  useEffect(() => {
    let cancelled = false
    tasksApi
      .projectTeam(projectId)
      .then((result) => {
        if (!cancelled) {
          setTeam(result)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setTeam({ ownerId: null, members: [] })
        }
      })

    return () => {
      cancelled = true
    }
  }, [projectId])

  return team
}
