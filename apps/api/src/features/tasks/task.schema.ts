import { z } from 'zod'

const priorities = ['low', 'medium', 'high', 'critical'] as const

const taskFields = {
  title: z
    .string('Task title is required')
    .trim()
    .min(1, 'Task title is required')
    .max(200, 'Title must be at most 200 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be at most 2000 characters'),
  priority: z.enum(priorities),
  assignee: z.string().optional(),
  epic: z.string().optional(),
  sprint: z.string().optional(),
  dueDate: z.string().datetime().optional(),
}

export const createTaskSchema = z.object({
  ...taskFields,
  list: z.string().optional(),
  project: z.string('Project ID is required'),
  description: taskFields.description.default(''),
  priority: taskFields.priority.default('medium'),
})

export const updateTaskSchema = z
  .object({
    ...taskFields,
    list: z.string().nullable(),
    sprint: z.string().nullable(),
    epic: z.string().nullable(),
    assignee: z.string().nullable(),
    dueDate: z.string().datetime().nullable(),
    rank: z.string().min(1, 'Rank is required').max(100),
    completed: z.boolean(),
  })
  .partial()

export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>
