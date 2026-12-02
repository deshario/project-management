import type { Response } from 'express'

export const SprintErrorCode = {
  SPRINT_NOT_FOUND: 'SPRINT_NOT_FOUND',
  SPRINT_STARTED: 'SPRINT_STARTED',
  INVALID_DATES: 'INVALID_DATES',
  SPRINT_NOT_PLANNING: 'SPRINT_NOT_PLANNING',
  ACTIVE_SPRINT_EXISTS: 'ACTIVE_SPRINT_EXISTS',
  SPRINT_NOT_ACTIVE: 'SPRINT_NOT_ACTIVE',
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
  SPRINT_NOT_PLANNING: {
    status: 400,
    message: 'This sprint has already started',
  },
  ACTIVE_SPRINT_EXISTS: {
    status: 409,
    message: 'Complete the active sprint before starting another one',
  },
  SPRINT_NOT_ACTIVE: {
    status: 400,
    message: 'Only the active sprint can be completed',
  },
}

export function sendSprintError(res: Response, code: SprintErrorCode) {
  const { status, message } = sprintErrors[code]
  res.status(status).json({ error: { code, message } })
}
