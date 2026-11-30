import { Router } from 'express'
import { validateBody } from '../../middleware/validateBody.js'
import * as controller from './task.controller.js'
import { createTaskSchema, updateTaskSchema } from './task.schema.js'

export const taskRouter = Router()

taskRouter.post('/', validateBody(createTaskSchema), controller.create)
taskRouter.get('/project/:projectId', controller.listByProject)
taskRouter.get('/:id', controller.getById)
taskRouter.patch('/:id', validateBody(updateTaskSchema), controller.update)
taskRouter.delete('/:id', controller.remove)
