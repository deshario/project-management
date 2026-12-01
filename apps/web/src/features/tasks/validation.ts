// Client-side copy of the API's task rules (apps/api task.schema.ts),
// so users get feedback before submitting.

export function validateTaskTitle(value: string) {
  const title = value.trim()

  if (!title) {
    return 'Task title is required'
  }

  if (title.length > 200) {
    return 'Title must be at most 200 characters'
  }

  return null
}

export function validateTaskDescription(value: string) {
  if (value.trim().length > 2000) {
    return 'Description must be at most 2000 characters'
  }

  return null
}
