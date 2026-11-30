import { Router } from 'express'
import { validateBody } from '../../middleware/validateBody.js'
import { login, logout, register } from './auth.controller.js'
import { loginSchema, registerSchema } from './auth.schema.js'

export const authRouter = Router()

authRouter.post('/register', validateBody(registerSchema), register)
authRouter.post('/login', validateBody(loginSchema), login)
authRouter.post('/logout', logout)
