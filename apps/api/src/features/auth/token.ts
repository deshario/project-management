import type { CookieOptions } from 'express'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET ?? ''

if (JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be set and at least 32 characters')
}

export const TOKEN_COOKIE_NAME = 'token'
// 1 day, for JWT and cookie
export const TOKEN_TTL_SECONDS = 60 * 60 * 24

export const tokenCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: TOKEN_TTL_SECONDS * 1000, // 1 day in ms
}

export function signToken(userId: string) {
  return jwt.sign({}, JWT_SECRET, {
    subject: userId,
    algorithm: 'HS256',
    expiresIn: TOKEN_TTL_SECONDS,
  })
}

export function verifyToken(token: string): { sub: string } | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] })
    if (typeof payload === 'string' || !payload.sub) {
      return null
    }

    return { sub: payload.sub }
  } catch {
    return null
  }
}
