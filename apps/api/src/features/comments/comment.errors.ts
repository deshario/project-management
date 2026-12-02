import type { Response } from 'express'

export const CommentErrorCode = {
  COMMENT_NOT_FOUND: 'COMMENT_NOT_FOUND',
  TASK_NOT_FOUND: 'TASK_NOT_FOUND',
  NOT_AUTHOR: 'NOT_AUTHOR',
} as const

export type CommentErrorCode =
  (typeof CommentErrorCode)[keyof typeof CommentErrorCode]

const commentErrors: Record<
  CommentErrorCode,
  { status: number; message: string }
> = {
  COMMENT_NOT_FOUND: { status: 404, message: 'Comment not found' },
  TASK_NOT_FOUND: { status: 404, message: 'Task not found' },
  NOT_AUTHOR: {
    status: 403,
    message: 'Only the author can change this comment',
  },
}

export function sendCommentError(res: Response, code: CommentErrorCode) {
  const { status, message } = commentErrors[code]
  res.status(status).json({ error: { code, message } })
}
