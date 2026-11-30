import type { LoginInput, RegisterInput } from './auth.schema.js'
import { hashPassword, verifyPassword } from './password.js'
import { UserModel } from './user.model.js'

export async function registerUser({
  email,
  username,
  password,
}: RegisterInput) {
  const passwordHash = await hashPassword(password)
  return UserModel.create({ email, username, passwordHash })
}

export async function loginUser({ email, password }: LoginInput) {
  const user = await UserModel.findOne({ email }).select('+passwordHash')
  const hash = user?.passwordHash as string | undefined
  if (!user || !hash) return null
  return (await verifyPassword(password, hash)) ? user : null
}
