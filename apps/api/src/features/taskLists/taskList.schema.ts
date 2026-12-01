import { z } from 'zod'

const taskListFields = {
  name: z
    .string('List name is required')
    .trim()
    .min(1, 'List name is required')
    .max(50, 'List name must be at most 50 characters'),
  rank: z.string().min(1, 'Rank is required').max(100),
}

export const createTaskListSchema = z.object({ name: taskListFields.name })

export const updateTaskListSchema = z.object(taskListFields).partial()

export type CreateTaskListInput = z.infer<typeof createTaskListSchema>
export type UpdateTaskListInput = z.infer<typeof updateTaskListSchema>
