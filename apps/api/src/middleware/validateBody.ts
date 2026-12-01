import type { RequestHandler } from 'express'
import type { z } from 'zod'

const VALIDATION_ERROR = 'VALIDATION_ERROR'

export function validateBody(schema: z.ZodType): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {})

    if (!result.success) {
      res.status(400).json({
        error: {
          code: VALIDATION_ERROR,
          message: result.error.issues[0].message,
        },
      })

      return
    }

    req.body = result.data
    next()
  }
}
