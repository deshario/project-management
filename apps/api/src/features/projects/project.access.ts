import type { RequestHandler } from 'express'
import { ProjectErrorCode } from './project.errors.js'
import { getMemberRole } from './project.service.js'

export const requireProjectOwner: RequestHandler<{ id: string }> = async (
  req,
  res,
  next,
) => {
  const role = await getMemberRole(req.params.id, req.userId ?? '')
  if (!role) {
    res.status(404).json({
      error: { code: ProjectErrorCode.NOT_FOUND, message: 'Project not found' },
    })
    return
  }
  if (role !== 'owner') {
    res.status(403).json({
      error: {
        code: ProjectErrorCode.NOT_PROJECT_OWNER,
        message: 'Only the project owner can do this',
      },
    })
    return
  }
  next()
}
