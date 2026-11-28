import type { RegisterInput } from './auth.schema.js'
import { hashPassword } from './password.js'
import { UserModel } from './user.model.js'

export async function registerUser({
  email,
  username,
  password,
}: RegisterInput) {
  const passwordHash = await hashPassword(password)
  return UserModel.create({ email, username, passwordHash })
}
