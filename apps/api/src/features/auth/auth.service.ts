import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
} from './auth.schema.js'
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
  if (!user) {
    return null
  }

  const isValid = await verifyPassword(password, user.passwordHash)

  return isValid ? user : null
}

export type ChangePasswordResult =
  | { ok: true; user: InstanceType<typeof UserModel> }
  | { ok: false; reason: 'USER_NOT_FOUND' | 'INVALID_CURRENT_PASSWORD' }

export async function changeUserPassword(
  userId: string,
  { currentPassword, newPassword }: ChangePasswordInput,
): Promise<ChangePasswordResult> {
  const user = await UserModel.findById(userId).select('+passwordHash')
  if (!user) {
    return {
      ok: false,
      reason: 'USER_NOT_FOUND',
    }
  }

  const isValid = await verifyPassword(currentPassword, user.passwordHash)
  if (!isValid) {
    return {
      ok: false,
      reason: 'INVALID_CURRENT_PASSWORD',
    }
  }

  user.passwordHash = await hashPassword(newPassword)
  await user.save()

  return { ok: true, user }
}
