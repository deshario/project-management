import { useEffect, useState } from 'react'
import { tasksApi } from './api/tasksApi'
import type { UserRef } from './api/types'

export function useProjectMembers(projectId: string) {
  const [members, setMembers] = useState<UserRef[]>([])

  useEffect(() => {
    let cancelled = false
    tasksApi
      .projectMembers(projectId)
      .then((result) => {
        if (!cancelled) {
          setMembers(result)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setMembers([])
        }
      })

    return () => {
      cancelled = true
    }
  }, [projectId])

  return members
}
