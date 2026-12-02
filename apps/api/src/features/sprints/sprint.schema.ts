import { z } from 'zod'

const sprintFields = {
  name: z
    .string('Sprint name is required')
    .trim()
    .min(1, 'Sprint name is required')
    .max(100, 'Name must be at most 100 characters'),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
}

export const createSprintSchema = z.object(sprintFields)

export const updateSprintSchema = z
  .object({
    ...sprintFields,
    startDate: z.string().datetime().nullable(),
    endDate: z.string().datetime().nullable(),
  })
  .partial()

export type CreateSprintInput = z.infer<typeof createSprintSchema>
export type UpdateSprintInput = z.infer<typeof updateSprintSchema>
