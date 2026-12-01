import { Router } from 'express'
import { validateBody } from '../../middleware/validateBody.js'
import * as controller from './comment.controller.js'
import { createCommentSchema, updateCommentSchema } from './comment.schema.js'

export const commentRouter = Router()

commentRouter.post('/', validateBody(createCommentSchema), controller.create)
commentRouter.get('/task/:taskId', controller.listByTask)
commentRouter.patch(
  '/:id',
  validateBody(updateCommentSchema),
  controller.update,
)
commentRouter.delete('/:id', controller.remove)
