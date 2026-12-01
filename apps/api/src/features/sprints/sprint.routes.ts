import { Router } from 'express'
import { validateBody } from '../../middleware/validateBody.js'
import * as controller from './sprint.controller.js'
import { createSprintSchema, updateSprintSchema } from './sprint.schema.js'

export const sprintRouter = Router()

sprintRouter.post('/', validateBody(createSprintSchema), controller.create)
sprintRouter.get('/project/:projectId', controller.listByProject)
sprintRouter.get('/:id', controller.getById)
sprintRouter.patch('/:id', validateBody(updateSprintSchema), controller.update)
sprintRouter.delete('/:id', controller.remove)
