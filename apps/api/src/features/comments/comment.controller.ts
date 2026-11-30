import type { Request, Response } from 'express'
import type { CreateCommentInput, UpdateCommentInput } from './comment.schema.js'
import * as commentService from './comment.service.js'

export async function create(req: Request, res: Response) {
  const userId = (req as any).userId as string
  const comment = await commentService.createComment(req.body as CreateCommentInput, userId)
  res.status(201).json({ comment })
}

export async function listByTask(req: Request<{ taskId: string }>, res: Response) {
  const comments = await commentService.getCommentsByTask(req.params.taskId)
  res.json({ comments })
}

export async function update(req: Request<{ id: string }>, res: Response) {
  const comment = await commentService.updateComment(req.params.id, req.body as UpdateCommentInput)
  if (!comment) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Comment not found' } })
    return
  }
  res.json({ comment })
}

export async function remove(req: Request<{ id: string }>, res: Response) {
  const comment = await commentService.deleteComment(req.params.id)
  if (!comment) {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Comment not found' } })
    return
  }
  res.status(204).end()
}
