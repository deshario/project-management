import type { Response } from 'express'

export const TaskErrorCode = {
  TASK_NOT_FOUND: 'TASK_NOT_FOUND',
  LIST_NOT_FOUND: 'LIST_NOT_FOUND',
  SPRINT_NOT_FOUND: 'SPRINT_NOT_FOUND',
  SPRINT_COMPLETED: 'SPRINT_COMPLETED',
  EPIC_NOT_FOUND: 'EPIC_NOT_FOUND',
} as const

export type TaskErrorCode = (typeof TaskErrorCode)[keyof typeof TaskErrorCode]

const taskErrors: Record<TaskErrorCode, { status: number; message: string }> = {
  TASK_NOT_FOUND: { status: 404, message: 'Task not found' },
  LIST_NOT_FOUND: {
    status: 404,
    message: 'List not found',
  },
  SPRINT_NOT_FOUND: { status: 404, message: 'Sprint not found' },
  EPIC_NOT_FOUND: { status: 404, message: 'Epic not found' },
  SPRINT_COMPLETED: {
    status: 400,
    message: "Tasks can't be added to a completed sprint",
  },
}

export function sendTaskError(res: Response, code: TaskErrorCode) {
  const { status, message } = taskErrors[code]
  res.status(status).json({ error: { code, message } })
}
