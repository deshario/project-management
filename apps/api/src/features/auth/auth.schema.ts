import { z } from 'zod'

export const registerSchema = z.object({
  email: z
    .string('Email is required')
    .trim()
    .toLowerCase()
    .pipe(z.email('Enter a valid email address')),
  username: z
    .string('Username is required')
    .trim()
    .toLowerCase()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must be at most 30 characters')
    .regex(
      /^[a-z0-9][a-z0-9_.]*$/,
      'Username can only contain letters, numbers, _ and . and must start with a letter or number',
    ),
  password: z
    .string('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters')
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/\d/, 'Password must contain at least one number'),
})

export type RegisterInput = z.infer<typeof registerSchema>

export const loginSchema = z.object({
  email: z
    .string('Email is required')
    .trim()
    .toLowerCase()
    .pipe(z.email('Enter a valid email address')),
  password: z
    .string('Password is required')
    .min(1, 'Password is required')
    .max(72, 'Password must be at most 72 characters'),
})

export type LoginInput = z.infer<typeof loginSchema>
