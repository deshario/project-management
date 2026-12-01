import { Router } from 'express'
import { rejectInvalidId } from '../../middleware/rejectInvalidId.js'
import { validateBody } from '../../middleware/validateBody.js'
import {
  requireMemberOfBodyProject,
  requireMemberOfParamProject,
  requireMemberOfTaskProject,
} from './task.access.js'
import * as controller from './task.controller.js'
import { TaskErrorCode, sendTaskError } from './task.errors.js'
import { createTaskSchema, updateTaskSchema } from './task.schema.js'

export const taskRouter = Router()

taskRouter.param(
  'id',
  rejectInvalidId((res) => sendTaskError(res, TaskErrorCode.TASK_NOT_FOUND)),
)

taskRouter.post(
  '/',
  validateBody(createTaskSchema),
  requireMemberOfBodyProject,
  controller.create,
)
taskRouter.get(
  '/project/:projectId',
  requireMemberOfParamProject,
  controller.listByProject,
)
taskRouter.get('/:id', requireMemberOfTaskProject, controller.getById)
taskRouter.patch(
  '/:id',
  requireMemberOfTaskProject,
  validateBody(updateTaskSchema),
  controller.update,
)
taskRouter.delete('/:id', requireMemberOfTaskProject, controller.remove)
