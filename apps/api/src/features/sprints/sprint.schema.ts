import { z } from 'zod'

const sprintStatuses = ['planning', 'active', 'completed'] as const

const sprintFields = {
  name: z
    .string('Sprint name is required')
    .trim()
    .min(1, 'Sprint name is required')
    .max(100, 'Name must be at most 100 characters'),
  project: z.string('Project ID is required'),
  status: z.enum(sprintStatuses),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
}

export const createSprintSchema = z.object({
  ...sprintFields,
  status: sprintFields.status.default('planning'),
})

export const updateSprintSchema = z.object(sprintFields).partial()

export type CreateSprintInput = z.infer<typeof createSprintSchema>
export type UpdateSprintInput = z.infer<typeof updateSprintSchema>
