import type { RequestHandler } from 'express'
import {
  ProjectErrorCode,
  sendProjectError,
} from '../projects/project.errors.js'
import { getMemberRole } from '../projects/project.service.js'
import { TaskErrorCode, sendTaskError } from './task.errors.js'
import { TaskModel } from './task.model.js'

export const requireMemberOfBodyProject: RequestHandler<
  unknown,
  unknown,
  { project: string }
> = async (req, res, next) => {
  const role = await getMemberRole(req.body.project, req.userId ?? '')

  if (!role) {
    sendProjectError(res, ProjectErrorCode.NOT_FOUND)

    return
  }

  next()
}

export const requireMemberOfParamProject: RequestHandler<{
  projectId: string
}> = async (req, res, next) => {
  const role = await getMemberRole(req.params.projectId, req.userId ?? '')

  if (!role) {
    sendProjectError(res, ProjectErrorCode.NOT_FOUND)

    return
  }

  next()
}

export const requireMemberOfTaskProject: RequestHandler<{
  id: string
}> = async (req, res, next) => {
  const task = await TaskModel.findById(req.params.id).select('project')
  const role = task
    ? await getMemberRole(String(task.project), req.userId ?? '')
    : null

  if (!role) {
    sendTaskError(res, TaskErrorCode.TASK_NOT_FOUND)

    return
  }

  next()
}
