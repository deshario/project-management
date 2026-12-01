import type { Task, TaskPriority } from './api/types'
import { validateTaskDescription, validateTaskTitle } from './validation'

export interface TaskFormValues {
  title: string
  description: string
  priority: TaskPriority
  assignee: string | null
  dueDate: string
}

export const EMPTY_TASK_FORM: TaskFormValues = {
  title: '',
  description: '',
  priority: 'medium',
  assignee: null,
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
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
  }
}

export function toDueDate(value: string) {
  return value ? new Date(value).toISOString() : null
}
