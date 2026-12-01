// Client-side copy of the API's register rules (apps/api auth.schema.ts),
// so users get feedback before submitting.

export function validateEmail(value: string) {
  if (!value.trim()) {
    return 'Email is required'
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
    return 'Enter a valid email address'
  }

  return null
}

export function validateUsername(value: string) {
  const v = value.trim().toLowerCase()
  if (!v) {
    return 'Username is required'
  }
  if (v.length < 3) {
    return 'Username must be at least 3 characters'
  }
  if (v.length > 30) {
    return 'Username must be at most 30 characters'
  }
  if (!/^[a-z0-9][a-z0-9_.]*$/.test(v)) {
    return 'Username can only contain letters, numbers, _ and . and must start with a letter or number'
  }

  return null
}

export function validatePassword(value: string) {
  if (!value) {
    return 'Password is required'
  }
  if (value.length < 8) {
    return 'Password must be at least 8 characters'
  }
  if (value.length > 72) {
    return 'Password must be at most 72 characters'
  }
  if (!/[A-Za-z]/.test(value)) {
    return 'Password must contain at least one letter'
  }
  if (!/\d/.test(value)) {
    return 'Password must contain at least one number'
  }

  return null
}
