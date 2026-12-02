import { CommentModel } from './comment.model.js'
import type {
  CreateCommentInput,
  UpdateCommentInput,
} from './comment.schema.js'

export async function createComment(
  input: CreateCommentInput,
  authorId: string,
) {
  const comment = await CommentModel.create({ ...input, author: authorId })

  return comment.populate('author', 'username email')
}

export function getCommentsByTask(taskId: string) {
  return CommentModel.find({ task: taskId })
    .populate('author', 'username email')
    .sort({ createdAt: 1 })
}

export function updateComment(commentId: string, input: UpdateCommentInput) {
  return CommentModel.findByIdAndUpdate(commentId, input, {
    new: true,
  }).populate('author', 'username email')
}

export function deleteComment(commentId: string) {
  return CommentModel.findByIdAndDelete(commentId)
}
