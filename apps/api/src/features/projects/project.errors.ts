import type { Response } from 'express'

export const ProjectErrorCode = {
  NOT_FOUND: 'NOT_FOUND',
  NOT_PROJECT_OWNER: 'NOT_PROJECT_OWNER',
  USER_NOT_FOUND: 'USER_NOT_FOUND',
  ALREADY_MEMBER: 'ALREADY_MEMBER',
  MEMBER_NOT_FOUND: 'MEMBER_NOT_FOUND',
  OWNER_CANNOT_BE_REMOVED: 'OWNER_CANNOT_BE_REMOVED',
} as const

export type ProjectErrorCode =
  (typeof ProjectErrorCode)[keyof typeof ProjectErrorCode]

const projectErrors: Record<
  ProjectErrorCode,
  { status: number; message: string }
> = {
  NOT_FOUND: { status: 404, message: 'Project not found' },
  NOT_PROJECT_OWNER: {
    status: 403,
    message: 'Only the project owner can do this',
  },
  USER_NOT_FOUND: { status: 404, message: 'No user with that email' },
  ALREADY_MEMBER: { status: 409, message: 'That user is already a member' },
  MEMBER_NOT_FOUND: {
    status: 404,
    message: "That user isn't a member of this project",
  },
  OWNER_CANNOT_BE_REMOVED: {
    status: 400,
    message: "The project owner can't be removed",
  },
}

export function sendProjectError(res: Response, code: ProjectErrorCode) {
  const { status, message } = projectErrors[code]
  res.status(status).json({ error: { code, message } })
}
