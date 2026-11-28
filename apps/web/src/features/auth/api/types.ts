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

export interface AuthApi {
  register(input: RegisterInput): Promise<{ user: User }>
}
