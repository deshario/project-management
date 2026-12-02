import type { Request, RequestHandler } from 'express'
import { isObjectIdOrHexString } from 'mongoose'
import { getMemberRole } from '../projects/project.service.js'
import { TaskModel } from '../tasks/task.model.js'
import { CommentErrorCode, sendCommentError } from './comment.errors.js'
import { CommentModel } from './comment.model.js'

async function isMemberOfTaskProject(taskId: string, userId: string) {
  if (!isObjectIdOrHexString(taskId)) {
    return false
  }

  const task = await TaskModel.findById(taskId).select('project')
  const role = task ? await getMemberRole(String(task.project), userId) : null

  return role !== null
}

type TaskRequest = Request<{ taskId?: string }, unknown, { task?: string }>

export function requireTaskMember(
  getTaskId: (req: TaskRequest) => string | undefined,
): RequestHandler<{ taskId?: string }, unknown, { task?: string }> {
  return async (req, res, next) => {
    const taskId = getTaskId(req) ?? ''

    if (!(await isMemberOfTaskProject(taskId, req.userId ?? ''))) {
      sendCommentError(res, CommentErrorCode.TASK_NOT_FOUND)

      return
    }

    next()
  }
}

export const requireCommentAuthor: RequestHandler<{ id: string }> = async (
  req,
  res,
  next,
) => {
  const userId = req.userId ?? ''
  const comment = await CommentModel.findById(req.params.id).select(
    'task author',
  )

  if (
    !comment ||
    !(await isMemberOfTaskProject(String(comment.task), userId))
  ) {
    sendCommentError(res, CommentErrorCode.COMMENT_NOT_FOUND)

    return
  }

  if (String(comment.author) !== userId) {
    sendCommentError(res, CommentErrorCode.NOT_AUTHOR)

    return
  }

  next()
}
