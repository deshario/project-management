import { z } from 'zod'

const projectFields = {
  name: z
    .string('Project name is required')
    .trim()
    .min(1, 'Project name is required')
    .max(100, 'Project name must be at most 100 characters'),
  description: z
    .string()
    .trim()
    .max(500, 'Description must be at most 500 characters'),
}

export const createProjectSchema = z.object({
  ...projectFields,
  description: projectFields.description.default(''),
})

export const updateProjectSchema = z.object(projectFields).partial()

export const addMemberSchema = z.object({
  email: z
    .string('Email is required')
    .trim()
    .toLowerCase()
    .pipe(z.email('Enter a valid email address')),
})

export type CreateProjectInput = z.infer<typeof createProjectSchema>
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>
export type AddMemberInput = z.infer<typeof addMemberSchema>
