import type { TaskPriority } from '../api/types'

export const PRIORITY_LABELS: Record<
  TaskPriority,
  { label: string; color: string }
> = {
  low: { label: 'Low', color: 'gray.6' },
  medium: { label: 'Medium', color: 'blue' },
  high: { label: 'High', color: 'orange' },
  critical: { label: 'Critical', color: 'red' },
}
