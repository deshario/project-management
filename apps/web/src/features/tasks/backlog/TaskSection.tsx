import { Badge, Card, Group, Table, Text } from '@mantine/core'
import {
  useState,
  type DragEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import type { Task } from '../api/types'
import { BacklogTaskRow } from './BacklogTaskRow'

export function TaskSection({
  title,
  details,
  actions,
  tasks,
  emptyText,
  onSelectTask,
  selectedIds,
  onRowClick,
  onDropTask,
}: {
  title: string
  details?: ReactNode
  actions: ReactNode
  tasks: Task[]
  emptyText: string
  onSelectTask: (task: Task, event: MouseEvent, sectionTasks: Task[]) => void
  selectedIds: string[]
  onRowClick: (task: Task, event: MouseEvent, sectionTasks: Task[]) => void
  onDropTask: (taskId: string) => void
}) {
  const [isDragOver, setIsDragOver] = useState(false)

  function handleDragOver(event: DragEvent) {
    event.preventDefault()
    setIsDragOver(true)
  }

  function handleDragLeave(event: DragEvent) {
    const leftSection =
      !(event.relatedTarget instanceof Node) ||
      !event.currentTarget.contains(event.relatedTarget)

    if (leftSection) {
      setIsDragOver(false)
    }
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault()
    setIsDragOver(false)
    onDropTask(event.dataTransfer.getData('text/plain'))
  }

  const borderColor = isDragOver
    ? 'var(--mantine-primary-color-filled)'
    : undefined

  return (
    <Card
      withBorder
      padding={0}
      style={{ borderColor }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <Group justify="space-between" wrap="nowrap" px="md" py="sm">
        <Group gap="xs">
          <Text fw={600}>{title}</Text>
          {details}
          <Badge size="sm" variant="light" color="gray">
            {tasks.length}
          </Badge>
        </Group>
        {actions}
      </Group>
      {tasks.length === 0 ? (
        <Text c="dimmed" size="sm" px="md" pb="md">
          {emptyText}
        </Text>
      ) : (
        <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
          <Table.Tbody>
            {tasks.map((task) => (
              <BacklogTaskRow
                key={task.id}
                task={task}
                isSelected={selectedIds.includes(task.id)}
                onSelect={(event) => onSelectTask(task, event, tasks)}
                onClick={(event) => onRowClick(task, event, tasks)}
              />
            ))}
          </Table.Tbody>
        </Table>
      )}
    </Card>
  )
}
