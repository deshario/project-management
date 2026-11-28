import { ApiError } from '@shared/api/ApiError'
import type { AuthApi, User } from './types'

// In-browser stand-in for /api/auth until the backend is wired up.
// Users live in localStorage so they survive reloads. Passwords are stored
// in plain text — this is a mock, never ship it.

const USERS_KEY = 'mock-api:users'
const LATENCY_MS = 400

interface StoredUser extends User {
  password: string
}

function loadUsers(): StoredUser[] {
  return JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]')
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function toPublic(stored: StoredUser): User {
  const { id, email, username, createdAt, updatedAt } = stored
  return { id, email, username, createdAt, updatedAt }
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
}
