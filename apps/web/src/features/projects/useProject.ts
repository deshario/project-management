import { useEffect, useState } from 'react'
import { ApiError } from '@shared/api/ApiError'
import { projectsApi } from './api/projectsApi'
import type { ProjectDetail } from './api/types'

export type ProjectState =
  | { status: 'loading' }
  | { status: 'not-found' }
  | { status: 'error'; message: string }
  | { status: 'ready'; project: ProjectDetail }

export function useProject(projectId: string) {
  const [state, setState] = useState<ProjectState>({ status: 'loading' })

  useEffect(() => {
    let cancelled = false
    projectsApi
      .get(projectId)
      .then(({ project }) => {
        if (!cancelled) {
          setState({ status: 'ready', project })
        }
      })
      .catch((err: unknown) => {
        if (cancelled) {
          return
        }

        if (err instanceof ApiError && err.status === 404) {
          setState({ status: 'not-found' })
        } else {
          setState({
            status: 'error',
            message: err instanceof Error ? err.message : String(err),
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [projectId])

  return state
}
