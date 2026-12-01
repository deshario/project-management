import { useCallback, useEffect, useState } from 'react'
import { tasksApi } from './api/tasksApi'
import type { Task } from './api/types'

export type TasksState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; tasks: Task[] }

export function useProjectTasks(projectId: string) {
  const [state, setState] = useState<TasksState>({ status: 'loading' })
  const [reloadKey, setReloadKey] = useState(0)

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setReloadKey((key) => key + 1)
  }, [])

  const reload = useCallback(() => {
    setReloadKey((key) => key + 1)
  }, [])

  const setTaskPlacement = useCallback(
    (taskId: string, list: string | null, rank: string) => {
      setState((current) => {
        if (current.status !== 'ready') {
          return current
        }

        const tasks = current.tasks.map((task) =>
          task.id === taskId ? { ...task, list, rank } : task,
        )

        return { status: 'ready', tasks }
      })
    },
    [],
  )

  useEffect(() => {
    let cancelled = false
    tasksApi
      .listByProject(projectId)
      .then(({ tasks }) => {
        if (!cancelled) {
          setState({ status: 'ready', tasks })
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState({
            status: 'error',
            message: err instanceof Error ? err.message : String(err),
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [projectId, reloadKey])

  return { state, retry, reload, setTaskPlacement }
}
