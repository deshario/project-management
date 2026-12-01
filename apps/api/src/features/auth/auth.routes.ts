import { Router } from 'express'
import { requireAuth } from '../../middleware/requireAuth.js'
import { validateBody } from '../../middleware/validateBody.js'
import {
  changePassword,
  login,
  logout,
  me,
  register,
} from './auth.controller.js'
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
} from './auth.schema.js'

export const authRouter = Router()

authRouter.post('/register', validateBody(registerSchema), register)
authRouter.post('/login', validateBody(loginSchema), login)
authRouter.post('/logout', logout)
authRouter.get('/me', requireAuth, me)
authRouter.post(
  '/change-password',
  requireAuth,
  validateBody(changePasswordSchema),
  changePassword,
)
