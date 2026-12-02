import { Router } from 'express'
import { rejectInvalidId } from '../../middleware/rejectInvalidId.js'
import { validateBody } from '../../middleware/validateBody.js'
import {
  requireProjectMember,
  requireProjectOwner,
} from '../projects/project.access.js'
import * as controller from './epic.controller.js'
import { sendEpicNotFound } from './epic.errors.js'
import { createEpicSchema, updateEpicSchema } from './epic.schema.js'

export const epicRouter = Router({ mergeParams: true })

epicRouter.param('epicId', rejectInvalidId(sendEpicNotFound))

epicRouter.get('/', requireProjectMember, controller.listByProject)
epicRouter.post(
  '/',
  requireProjectOwner,
  validateBody(createEpicSchema),
  controller.create,
)
epicRouter.patch(
  '/:epicId',
  requireProjectOwner,
  validateBody(updateEpicSchema),
  controller.update,
)
epicRouter.delete('/:epicId', requireProjectOwner, controller.remove)
