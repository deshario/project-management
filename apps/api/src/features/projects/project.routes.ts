import { Router } from 'express'
import { rejectInvalidId } from '../../middleware/rejectInvalidId.js'
import { validateBody } from '../../middleware/validateBody.js'
import { epicRouter } from '../epics/epic.routes.js'
import { sprintRouter } from '../sprints/sprint.routes.js'
import { taskListRouter } from '../taskLists/taskList.routes.js'
import * as taskController from '../tasks/task.controller.js'
import { requireProjectMember, requireProjectOwner } from './project.access.js'
import * as controller from './project.controller.js'
import { ProjectErrorCode, sendProjectError } from './project.errors.js'
import {
  addMemberSchema,
  createProjectSchema,
  updateProjectSchema,
} from './project.schema.js'

export const projectRouter = Router()

projectRouter.param(
  'id',
  rejectInvalidId((res) => sendProjectError(res, ProjectErrorCode.NOT_FOUND)),
)
projectRouter.param(
  'userId',
  rejectInvalidId((res) =>
    sendProjectError(res, ProjectErrorCode.MEMBER_NOT_FOUND),
  ),
)

projectRouter.post('/', validateBody(createProjectSchema), controller.create)
projectRouter.get('/', controller.list)
projectRouter.get('/:id', controller.getById)
projectRouter.patch(
  '/:id',
  requireProjectOwner,
  validateBody(updateProjectSchema),
  controller.update,
)
projectRouter.delete('/:id', requireProjectOwner, controller.remove)
projectRouter.post(
  '/:id/members',
  requireProjectOwner,
  validateBody(addMemberSchema),
  controller.addMember,
)
projectRouter.delete('/:id/members/:userId', controller.removeMember)
projectRouter.get(
  '/:id/tasks',
  requireProjectMember,
  taskController.listByProject,
)
projectRouter.use('/:id/lists', taskListRouter)
projectRouter.use('/:id/sprints', sprintRouter)
projectRouter.use('/:id/epics', epicRouter)
