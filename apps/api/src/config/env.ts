import { z } from 'zod'

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535), // valid TCP port range
  MONGODB_URI: z
    .string()
    .regex(
      /^mongodb(\+srv)?:\/\/\S+$/,
      'Must start with mongodb:// or mongodb+srv://',
    ),
})

const result = envSchema.safeParse(process.env)

if (!result.success) {
  console.error(
    'Invalid environment variables:\n' + z.prettifyError(result.error),
  )
  process.exit(1)
}

export const env = result.data
