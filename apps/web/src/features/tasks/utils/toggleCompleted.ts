import { tasksApi } from '../api/tasksApi'
import type { Task } from '../api/types'

export async function toggleCompleted(
  task: Task,
  patchTask: (taskId: string, changes: Partial<Task>) => void,
) {
  const completed = task.completedAt === null
  patchTask(task.id, {
    completedAt: completed ? new Date().toISOString() : null,
  })

  try {
    const { task: saved } = await tasksApi.update(task.id, { completed })
    patchTask(task.id, { completedAt: saved.completedAt, rank: saved.rank })
  } catch (err) {
    patchTask(task.id, { completedAt: task.completedAt })
    throw err
  }
}
