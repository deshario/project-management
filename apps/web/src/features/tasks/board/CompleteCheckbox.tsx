import { Checkbox } from '@mantine/core'
import type { Task } from '../api/types'

export function CompleteCheckbox({
  task,
  onToggle,
}: {
  task: Task
  onToggle: (task: Task) => void
}) {
  const isCompleted = task.completedAt !== null

  return (
    <Checkbox
      size="xs"
      radius="xl"
      color="green"
      checked={isCompleted}
      aria-label={
        isCompleted
          ? `Mark ${task.title} as not completed`
          : `Complete ${task.title}`
      }
      onClick={(event) => event.stopPropagation()}
      onChange={() => onToggle(task)}
    />
  )
}
