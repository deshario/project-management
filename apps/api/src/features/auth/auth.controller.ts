import type { Request, Response } from 'express'
import { mongo } from 'mongoose'
import { AuthErrorCode } from './auth.errors.js'
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
} from './auth.schema.js'
import { changeUserPassword, loginUser, registerUser } from './auth.service.js'
import { TOKEN_COOKIE_NAME, signToken, tokenCookieOptions } from './token.js'
import { UserModel } from './user.model.js'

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

type User = InstanceType<typeof UserModel>

function toPublicUser(user: User) {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

export async function register(
  req: Request<Record<string, string>, unknown, RegisterInput>,
  res: Response,
) {
  try {
    const user = await registerUser(req.body)
    res.status(201).json({ user: toPublicUser(user) })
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

export async function login(
  req: Request<Record<string, string>, unknown, LoginInput>,
  res: Response,
) {
  const user = await loginUser(req.body)
  if (!user) {
    res.status(401).json({
      error: {
        code: AuthErrorCode.INVALID_CREDENTIALS,
        message: 'Invalid email or password',
      },
    })
    return
  }
  res.cookie(TOKEN_COOKIE_NAME, signToken(user.id), tokenCookieOptions)
  res.json({ user: toPublicUser(user) })
}

export function logout(_req: Request, res: Response) {
  res.clearCookie(TOKEN_COOKIE_NAME, tokenCookieOptions)
  res.status(204).end()
}

function rejectUnknownUser(res: Response) {
  res.clearCookie(TOKEN_COOKIE_NAME, tokenCookieOptions)
  res.status(401).json({
    error: { code: AuthErrorCode.UNAUTHENTICATED, message: 'Please log in' },
  })
}

export async function me(req: Request, res: Response) {
  const user = await UserModel.findById(req.userId)
  if (!user) {
    rejectUnknownUser(res)
    return
  }
  res.json({ user: toPublicUser(user) })
}

export async function changePassword(
  req: Request<Record<string, string>, unknown, ChangePasswordInput>,
  res: Response,
) {
  const result = await changeUserPassword(req.userId ?? '', req.body)
  if (!result.ok) {
    if (result.reason === 'USER_NOT_FOUND') {
      rejectUnknownUser(res)
      return
    }
    res.status(400).json({
      error: {
        code: AuthErrorCode.INVALID_CURRENT_PASSWORD,
        message: 'Current password is incorrect',
      },
    })
    return
  }
  res.json({ user: toPublicUser(result.user) })
}
