import type { RequestHandler } from 'express'
import { ProjectErrorCode, sendProjectError } from './project.errors.js'
import { getMemberRole } from './project.service.js'

export const requireProjectOwner: RequestHandler<{ id: string }> = async (
  req,
  res,
  next,
) => {
  const role = await getMemberRole(req.params.id, req.userId ?? '')

  if (!role) {
    sendProjectError(res, ProjectErrorCode.NOT_FOUND)

    return
  }

  if (role !== 'owner') {
    sendProjectError(res, ProjectErrorCode.NOT_PROJECT_OWNER)

    return
  }

  next()
}

export const requireProjectMember: RequestHandler<{ id: string }> = async (
  req,
  res,
  next,
) => {
  const role = await getMemberRole(req.params.id, req.userId ?? '')

  if (!role) {
    sendProjectError(res, ProjectErrorCode.NOT_FOUND)

    return
  }

  next()
}
