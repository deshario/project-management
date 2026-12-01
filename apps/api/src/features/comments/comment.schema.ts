import { z } from 'zod'

export const createCommentSchema = z.object({
  body: z
    .string('Comment body is required')
    .trim()
    .min(1, 'Comment body is required')
    .max(2000, 'Comment must be at most 2000 characters'),
  task: z.string('Task ID is required'),
})

export const updateCommentSchema = z.object({
  body: z
    .string('Comment body is required')
    .trim()
    .min(1, 'Comment body is required')
    .max(2000, 'Comment must be at most 2000 characters'),
})

export type CreateCommentInput = z.infer<typeof createCommentSchema>
export type UpdateCommentInput = z.infer<typeof updateCommentSchema>
