import type { Request, Response } from 'express'
import { mongo } from 'mongoose'
import { AuthErrorCode } from './auth.errors.js'
import type { RegisterInput } from './auth.schema.js'
import { registerUser } from './auth.service.js'

const DUPLICATE_KEY_ERROR = 11000

const DUPLICATE_ERRORS = {
  email: {
    code: AuthErrorCode.EMAIL_TAKEN,
    message: 'Email is already registered',
  },
  username: {
    code: AuthErrorCode.USERNAME_TAKEN,
    message: 'Username is already taken',
  },
}

export async function register(req: Request, res: Response) {
  try {
    const user = await registerUser(req.body as RegisterInput)
    res.status(201).json({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    })
  } catch (err) {
    if (
      err instanceof mongo.MongoServerError &&
      err.code === DUPLICATE_KEY_ERROR
    ) {
      const field = err.keyPattern?.username ? 'username' : 'email'
      res.status(409).json({ error: DUPLICATE_ERRORS[field] })
      return
    }
    throw err
  }
}
