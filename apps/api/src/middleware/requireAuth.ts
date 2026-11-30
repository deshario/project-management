import type { RequestHandler } from 'express'
import { AuthErrorCode } from '../features/auth/auth.errors.js'
import { TOKEN_COOKIE_NAME, verifyToken } from '../features/auth/token.js'

declare global {
  namespace Express {
    interface Request {
      userId?: string
    }
  }
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const payload = verifyToken(req.cookies?.[TOKEN_COOKIE_NAME] ?? '')
  if (!payload) {
    res.status(401).json({
      error: { code: AuthErrorCode.UNAUTHENTICATED, message: 'Please log in' },
    })
    return
  }
  req.userId = payload.sub
  next()
}
