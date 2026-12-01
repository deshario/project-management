import type { Response } from 'express'

export const TaskErrorCode = {
  TASK_NOT_FOUND: 'TASK_NOT_FOUND',
  LIST_NOT_FOUND: 'LIST_NOT_FOUND',
} as const

export type TaskErrorCode = (typeof TaskErrorCode)[keyof typeof TaskErrorCode]

const taskErrors: Record<TaskErrorCode, { status: number; message: string }> = {
  TASK_NOT_FOUND: { status: 404, message: 'Task not found' },
  LIST_NOT_FOUND: {
    status: 404,
    message: 'List not found in this project',
  },
}

export function sendTaskError(res: Response, code: TaskErrorCode) {
  const { status, message } = taskErrors[code]
  res.status(status).json({ error: { code, message } })
}
