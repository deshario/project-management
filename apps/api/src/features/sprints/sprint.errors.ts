import type { Response } from 'express'

export const SprintErrorCode = {
  SPRINT_NOT_FOUND: 'SPRINT_NOT_FOUND',
  SPRINT_STARTED: 'SPRINT_STARTED',
  INVALID_DATES: 'INVALID_DATES',
} as const

export type SprintErrorCode =
  (typeof SprintErrorCode)[keyof typeof SprintErrorCode]

const sprintErrors: Record<
  SprintErrorCode,
  { status: number; message: string }
> = {
  SPRINT_NOT_FOUND: { status: 404, message: 'Sprint not found' },
  SPRINT_STARTED: {
    status: 400,
    message: "A sprint that has started can't be deleted",
  },
  INVALID_DATES: {
    status: 400,
    message: "End date can't be before the start date",
  },
}

export function sendSprintError(res: Response, code: SprintErrorCode) {
  const { status, message } = sprintErrors[code]
  res.status(status).json({ error: { code, message } })
}
