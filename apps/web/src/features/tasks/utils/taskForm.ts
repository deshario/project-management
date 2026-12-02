import type { Task, TaskPriority } from '../api/types'

// Client-side copy of the API's task rules (apps/api task.schema.ts),
// so users get feedback before submitting.

function validateTaskTitle(value: string) {
  const title = value.trim()

  if (!title) {
    return 'Task title is required'
  }

  if (title.length > 200) {
    return 'Title must be at most 200 characters'
  }

  return null
}

function validateTaskDescription(value: string) {
  if (value.trim().length > 2000) {
    return 'Description must be at most 2000 characters'
  }

  return null
}

export interface TaskFormValues {
  title: string
  description: string
  priority: TaskPriority
  assignee: string | null
  epic: string | null
  dueDate: string
}

export const EMPTY_TASK_FORM: TaskFormValues = {
  title: '',
  description: '',
  priority: 'medium',
  assignee: null,
  epic: null,
  dueDate: '',
}

export const taskFormValidation = {
  title: validateTaskTitle,
  description: validateTaskDescription,
}

export function toTaskFormValues(task: Task): TaskFormValues {
  return {
    title: task.title,
    description: task.description,
    priority: task.priority,
    assignee: task.assignee?.id ?? null,
    epic: task.epic?.id ?? null,
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
  }
}

export function toDueDate(value: string) {
  return value ? new Date(value).toISOString() : null
}
