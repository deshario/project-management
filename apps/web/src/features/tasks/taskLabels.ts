import type { TaskPriority, TaskStatus } from './api/types'

export const STATUS_LABELS: Record<
  TaskStatus,
  { label: string; color: string }
> = {
  todo: { label: 'To do', color: 'gray' },
  in_progress: { label: 'In progress', color: 'blue' },
  in_review: { label: 'In review', color: 'violet' },
  done: { label: 'Done', color: 'green' },
}

export const PRIORITY_LABELS: Record<
  TaskPriority,
  { label: string; color: string }
> = {
  low: { label: 'Low', color: 'gray' },
  medium: { label: 'Medium', color: 'blue' },
  high: { label: 'High', color: 'orange' },
  critical: { label: 'Critical', color: 'red' },
}
