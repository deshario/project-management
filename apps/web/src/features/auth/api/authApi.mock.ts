import { ApiError } from '@shared/api/ApiError'
import type { AuthApi, User } from './types'

// In-browser stand-in for /api/auth until the backend is wired up.
// Users live in localStorage so they survive reloads. Passwords are stored
// in plain text — this is a mock, never ship it.
//
// The real API keeps the session in an httpOnly cookie that JS can't touch.
// SESSION_KEY fakes that cookie; nothing outside this file may read it.

const USERS_KEY = 'mock-api:users'
const SESSION_KEY = 'mock-api:session'
const LATENCY_MS = 400

interface StoredUser extends User {
  password: string
}

export const DEMO_CREDENTIALS = {
  email: 'demo@example.com',
  password: 'demo1234',
}

const DEMO_USER: StoredUser = {
  id: 'demo-user',
  email: DEMO_CREDENTIALS.email,
  username: 'demo',
  password: DEMO_CREDENTIALS.password,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
}

function loadUsers(): StoredUser[] {
  const users: StoredUser[] = JSON.parse(
    localStorage.getItem(USERS_KEY) ?? '[]',
  )
  return users.some((u) => u.id === DEMO_USER.id)
    ? users
    : [DEMO_USER, ...users]
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function toPublic(stored: StoredUser): User {
  const { id, email, username, createdAt, updatedAt } = stored
  return { id, email, username, createdAt, updatedAt }
}

function currentUser() {
  const userId = localStorage.getItem(SESSION_KEY)
  return loadUsers().find((u) => u.id === userId)
}

const delay = () => new Promise((r) => setTimeout(r, LATENCY_MS))

export const mockAuthApi: AuthApi = {
  async register(input) {
    await delay()
    const email = input.email.trim().toLowerCase()
    const username = input.username.trim().toLowerCase()
    const users = loadUsers()

    if (users.some((u) => u.email === email)) {
      throw new ApiError(409, 'EMAIL_TAKEN', 'Email is already registered')
    }
    if (users.some((u) => u.username === username)) {
      throw new ApiError(409, 'USERNAME_TAKEN', 'Username is already taken')
    }

    const now = new Date().toISOString()
    const user: StoredUser = {
      id: crypto.randomUUID(),
      email,
      username,
      password: input.password,
      createdAt: now,
      updatedAt: now,
    }
    saveUsers([...users, user])
    return { user: toPublic(user) }
  },

  async login({ email, password }) {
    await delay()
    const user = loadUsers().find((u) => u.email === email.trim().toLowerCase())
    // Same error for unknown email and wrong password (no user enumeration).
    if (!user || user.password !== password) {
      throw new ApiError(
        401,
        'INVALID_CREDENTIALS',
        'Invalid email or password',
      )
    }
    localStorage.setItem(SESSION_KEY, user.id)
    return { user: toPublic(user) }
  },

  async me() {
    await delay()
    const user = currentUser()
    if (!user) {
      localStorage.removeItem(SESSION_KEY)
      throw new ApiError(401, 'UNAUTHENTICATED', 'Please log in')
    }
    return { user: toPublic(user) }
  },

  async logout() {
    await delay()
    localStorage.removeItem(SESSION_KEY)
  },

  async changePassword({ currentPassword, newPassword }) {
    await delay()
    const user = currentUser()
    if (!user) throw new ApiError(401, 'UNAUTHENTICATED', 'Please log in')
    if (user.password !== currentPassword) {
      throw new ApiError(
        400,
        'INVALID_CURRENT_PASSWORD',
        'Current password is incorrect',
      )
    }

    const updated: StoredUser = {
      ...user,
      password: newPassword,
      updatedAt: new Date().toISOString(),
    }
    // loadUsers() may include the built-in demo user, so save the full list.
    saveUsers(loadUsers().map((u) => (u.id === user.id ? updated : u)))
    return { user: toPublic(updated) }
  },
}
