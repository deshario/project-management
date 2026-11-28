export interface User {
  id: string
  email: string
  username: string
  createdAt: string
  updatedAt: string
}

export interface RegisterInput {
  email: string
  username: string
  password: string
}

export interface LoginInput {
  email: string
  password: string
}

export interface ChangePasswordInput {
  currentPassword: string
  newPassword: string
}

// Mirrors /api/auth. The session is an httpOnly cookie set by the server,
// so no token ever reaches the frontend.
export interface AuthApi {
  register(input: RegisterInput): Promise<{ user: User }>
  login(input: LoginInput): Promise<{ user: User }>
  me(): Promise<{ user: User }>
  logout(): Promise<void>
  /** Not in the backend yet; returns the user with a fresh updatedAt. */
  changePassword(input: ChangePasswordInput): Promise<{ user: User }>
}
