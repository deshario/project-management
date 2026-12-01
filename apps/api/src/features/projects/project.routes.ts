import { Router } from 'express'
import { validateBody } from '../../middleware/validateBody.js'
import { requireProjectOwner } from './project.access.js'
import * as controller from './project.controller.js'
import { createProjectSchema, updateProjectSchema } from './project.schema.js'

export const projectRouter = Router()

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
projectRouter.post('/:id/members', controller.addMember)
projectRouter.delete('/:id/members/:userId', controller.removeMember)
