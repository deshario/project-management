import { z } from 'zod'

const epicFields = {
  name: z
    .string('Epic name is required')
    .trim()
    .min(1, 'Epic name is required')
    .max(100, 'Name must be at most 100 characters'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must be at most 500 characters'),
  project: z.string('Project ID is required'),
}

export const createEpicSchema = z.object({
  ...epicFields,
  description: epicFields.description.default(''),
})

export const updateEpicSchema = z.object(epicFields).partial()

export type CreateEpicInput = z.infer<typeof createEpicSchema>
export type UpdateEpicInput = z.infer<typeof updateEpicSchema>
