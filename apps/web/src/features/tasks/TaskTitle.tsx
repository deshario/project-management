import { Text } from '@mantine/core'
import type { Task } from './api/types'

export function TaskTitle({
  task,
  lineClamp,
}: {
  task: Task
  lineClamp: number
}) {
  const isCompleted = task.completedAt !== null

  return (
    <Text
      size="sm"
      fw={500}
      lineClamp={lineClamp}
      c={isCompleted ? 'dimmed' : undefined}
      td={isCompleted ? 'line-through' : undefined}
    >
      {task.title}
    </Text>
  )
}
