import { Router } from 'express'
import { validateBody } from '../../middleware/validateBody.js'
import * as controller from './epic.controller.js'
import { createEpicSchema, updateEpicSchema } from './epic.schema.js'

export const epicRouter = Router()

epicRouter.post('/', validateBody(createEpicSchema), controller.create)
epicRouter.get('/project/:projectId', controller.listByProject)
epicRouter.get('/:id', controller.getById)
epicRouter.patch('/:id', validateBody(updateEpicSchema), controller.update)
epicRouter.delete('/:id', controller.remove)
