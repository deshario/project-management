import type { ChangePasswordInput, LoginInput, User } from '@shared/auth/types'

export interface RegisterInput {
  email: string
  username: string
  password: string
}

// Mirrors /api/auth. The session is an httpOnly cookie set by the server,
// so no token ever reaches the frontend.
export interface AuthApi {
  register(input: RegisterInput): Promise<{ user: User }>
  login(input: LoginInput): Promise<{ user: User }>
  me(): Promise<{ user: User }>
  logout(): Promise<void>
  changePassword(input: ChangePasswordInput): Promise<{ user: User }>
}
