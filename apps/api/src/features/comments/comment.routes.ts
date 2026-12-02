import { Router } from 'express'
import { rejectInvalidId } from '../../middleware/rejectInvalidId.js'
import { validateBody } from '../../middleware/validateBody.js'
import { requireCommentAuthor, requireTaskMember } from './comment.access.js'
import * as controller from './comment.controller.js'
import { CommentErrorCode, sendCommentError } from './comment.errors.js'
import { createCommentSchema, updateCommentSchema } from './comment.schema.js'

export const commentRouter = Router()

commentRouter.param(
  'id',
  rejectInvalidId((res) =>
    sendCommentError(res, CommentErrorCode.COMMENT_NOT_FOUND),
  ),
)
commentRouter.param(
  'taskId',
  rejectInvalidId((res) =>
    sendCommentError(res, CommentErrorCode.TASK_NOT_FOUND),
  ),
)

commentRouter.post(
  '/',
  validateBody(createCommentSchema),
  requireTaskMember((req) => req.body.task),
  controller.create,
)
commentRouter.get(
  '/task/:taskId',
  requireTaskMember((req) => req.params.taskId),
  controller.listByTask,
)
commentRouter.patch(
  '/:id',
  requireCommentAuthor,
  validateBody(updateCommentSchema),
  controller.update,
)
commentRouter.delete('/:id', requireCommentAuthor, controller.remove)
