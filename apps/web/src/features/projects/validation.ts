// Client-side copy of the API's project rules (apps/api project.schema.ts),
// so users get feedback before submitting.

export function validateProjectName(value: string) {
  const v = value.trim()
  if (!v) {
    return 'Project name is required'
  }
  if (v.length > 100) {
    return 'Project name must be at most 100 characters'
  }

  return null
}

export function validateProjectDescription(value: string) {
  if (value.trim().length > 500) {
    return 'Description must be at most 500 characters'
  }

  return null
}

export function validateMemberEmail(value: string) {
  const email = value.trim()

  if (!email) {
    return 'Email is required'
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return 'Enter a valid email address'
  }

  return null
}
