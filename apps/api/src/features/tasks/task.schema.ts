import { z } from 'zod'

const statuses = ['todo', 'in_progress', 'in_review', 'done'] as const
const priorities = ['low', 'medium', 'high', 'critical'] as const

export const createTaskSchema = z.object({
  title: z
    .string('Task title is required')
    .trim()
    .min(1, 'Task title is required')
    .max(200, 'Title must be at most 200 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be at most 2000 characters')
    .optional()
    .default(''),
  status: z.enum(statuses).optional().default('todo'),
  priority: z.enum(priorities).optional().default('medium'),
  assignee: z.string().optional(),
  project: z.string('Project ID is required'),
  epic: z.string().optional(),
  sprint: z.string().optional(),
  dueDate: z.string().datetime().optional(),
})

export const updateTaskSchema = createTaskSchema.partial()

export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>
