import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '@shared/api/errorMessage'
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

  const patchTask = useCallback((taskId: string, changes: Partial<Task>) => {
    setState((current) => {
      if (current.status !== 'ready') {
        return current
      }

      const tasks = current.tasks.map((task) =>
        task.id === taskId ? { ...task, ...changes } : task,
      )

      return { status: 'ready', tasks }
    })
  }, [])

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
            message: errorMessage(err),
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [projectId, reloadKey])

  return { state, retry, reload, patchTask }
}
