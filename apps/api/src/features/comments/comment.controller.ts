import type { Request, Response } from 'express'
import type { BodyRequest } from '../../types/http.js'
import { CommentErrorCode, sendCommentError } from './comment.errors.js'
import type {
  CreateCommentInput,
  UpdateCommentInput,
} from './comment.schema.js'
import * as commentService from './comment.service.js'

export async function create(
  req: BodyRequest<CreateCommentInput>,
  res: Response,
) {
  const userId = req.userId ?? ''
  const comment = await commentService.createComment(req.body, userId)
  res.status(201).json({ comment })
}

export async function listByTask(
  req: Request<{ taskId: string }>,
  res: Response,
) {
  const comments = await commentService.getCommentsByTask(req.params.taskId)
  res.json({ comments })
}

export async function update(
  req: BodyRequest<UpdateCommentInput, { id: string }>,
  res: Response,
) {
  const comment = await commentService.updateComment(req.params.id, req.body)
  if (!comment) {
    sendCommentError(res, CommentErrorCode.COMMENT_NOT_FOUND)

    return
  }
  res.json({ comment })
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  const comment = await commentService.deleteComment(req.params.id)
  if (!comment) {
    sendCommentError(res, CommentErrorCode.COMMENT_NOT_FOUND)

    return
  }
  res.status(204).end()
}
