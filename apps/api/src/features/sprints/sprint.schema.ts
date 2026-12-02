import { z } from 'zod'

const sprintFields = {
  name: z
    .string('Sprint name is required')
    .trim()
    .min(1, 'Sprint name is required')
    .max(100, 'Name must be at most 100 characters'),
  startDate: z.string().datetime().nullish(),
  endDate: z.string().datetime().nullish(),
}

export const createSprintSchema = z.object(sprintFields)

export const updateSprintSchema = z.object(sprintFields).partial()

export type CreateSprintInput = z.infer<typeof createSprintSchema>
export type UpdateSprintInput = z.infer<typeof updateSprintSchema>
