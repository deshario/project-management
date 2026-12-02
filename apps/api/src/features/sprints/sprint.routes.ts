import { Router } from 'express'
import { rejectInvalidId } from '../../middleware/rejectInvalidId.js'
import { validateBody } from '../../middleware/validateBody.js'
import {
  requireProjectMember,
  requireProjectOwner,
} from '../projects/project.access.js'
import * as controller from './sprint.controller.js'
import { SprintErrorCode, sendSprintError } from './sprint.errors.js'
import { createSprintSchema, updateSprintSchema } from './sprint.schema.js'

export const sprintRouter = Router({ mergeParams: true })

sprintRouter.param(
  'sprintId',
  rejectInvalidId((res) =>
    sendSprintError(res, SprintErrorCode.SPRINT_NOT_FOUND),
  ),
)

sprintRouter.get('/', requireProjectMember, controller.listByProject)
sprintRouter.post(
  '/',
  requireProjectOwner,
  validateBody(createSprintSchema),
  controller.create,
)
sprintRouter.patch(
  '/:sprintId',
  requireProjectOwner,
  validateBody(updateSprintSchema),
  controller.update,
)
sprintRouter.delete('/:sprintId', requireProjectOwner, controller.remove)
sprintRouter.post('/:sprintId/start', requireProjectOwner, controller.start)
sprintRouter.post(
  '/:sprintId/complete',
  requireProjectOwner,
  controller.complete,
)
