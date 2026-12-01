import { Router } from 'express'
import { rejectInvalidId } from '../../middleware/rejectInvalidId.js'
import { validateBody } from '../../middleware/validateBody.js'
import {
  requireProjectMember,
  requireProjectOwner,
} from '../projects/project.access.js'
import * as controller from './taskList.controller.js'
import { TaskListErrorCode, sendTaskListError } from './taskList.errors.js'
import {
  createTaskListSchema,
  updateTaskListSchema,
} from './taskList.schema.js'

export const taskListRouter = Router({ mergeParams: true })

taskListRouter.param(
  'listId',
  rejectInvalidId((res) =>
    sendTaskListError(res, TaskListErrorCode.LIST_NOT_FOUND),
  ),
)

taskListRouter.get('/', requireProjectMember, controller.list)
taskListRouter.post(
  '/',
  requireProjectOwner,
  validateBody(createTaskListSchema),
  controller.create,
)
taskListRouter.patch(
  '/:listId',
  requireProjectOwner,
  validateBody(updateTaskListSchema),
  controller.update,
)
taskListRouter.delete('/:listId', requireProjectOwner, controller.remove)
