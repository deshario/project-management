import type { Response } from 'express'

export const TaskListErrorCode = {
  LIST_NOT_FOUND: 'LIST_NOT_FOUND',
  LAST_LIST: 'LAST_LIST',
} as const

export type TaskListErrorCode =
  (typeof TaskListErrorCode)[keyof typeof TaskListErrorCode]

const taskListErrors: Record<
  TaskListErrorCode,
  { status: number; message: string }
> = {
  LIST_NOT_FOUND: { status: 404, message: 'List not found' },
  LAST_LIST: {
    status: 400,
    message:
      "A project needs at least one list, so the last one can't be deleted",
  },
}

export function sendTaskListError(res: Response, code: TaskListErrorCode) {
  const { status, message } = taskListErrors[code]
  res.status(status).json({ error: { code, message } })
}
