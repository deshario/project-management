import { z } from 'zod'

const statuses = ['todo', 'in_progress', 'in_review', 'done'] as const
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
  status: z.enum(statuses),
  priority: z.enum(priorities),
  assignee: z.string().optional(),
  project: z.string('Project ID is required'),
  epic: z.string().optional(),
  sprint: z.string().optional(),
  dueDate: z.string().datetime().optional(),
}

export const createTaskSchema = z.object({
  ...taskFields,
  description: taskFields.description.default(''),
  status: taskFields.status.default('todo'),
  priority: taskFields.priority.default('medium'),
})

export const updateTaskSchema = z.object(taskFields).partial()

export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>
