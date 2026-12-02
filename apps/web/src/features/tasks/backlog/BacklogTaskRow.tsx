import { Avatar, Badge, Checkbox, Group, Table, Text } from '@mantine/core'
import type { DragEvent, MouseEvent } from 'react'
import type { Task } from '../api/types'
import { PRIORITY_LABELS } from '../utils/taskLabels'
import { EpicBadge } from '../EpicBadge'
import { TaskTitle } from '../TaskTitle'
import { mediumDateFormat } from '../utils/dateFormat'

export function BacklogTaskRow({
  task,
  readOnly = false,
  isSelected = false,
  onSelect,
  onClick,
}: {
  task: Task
  readOnly?: boolean
  isSelected?: boolean
  onSelect?: (event: MouseEvent) => void
  onClick: (event: MouseEvent) => void
}) {
  const priority = PRIORITY_LABELS[task.priority]

  function handleDragStart(event: DragEvent) {
    event.dataTransfer.setData('text/plain', task.id)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <Table.Tr
      draggable={!readOnly}
      onDragStart={handleDragStart}
      onClick={onClick}
      style={{ cursor: readOnly ? 'pointer' : 'grab', userSelect: 'none' }}
      bg={isSelected ? 'var(--mantine-primary-color-light)' : undefined}
      aria-selected={isSelected}
      data-task-id={task.id}
    >
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          {!readOnly && (
            <Checkbox
              size="xs"
              checked={isSelected}
              readOnly
              aria-label={`Select ${task.title}`}
              onClick={(event) => {
                event.stopPropagation()
                onSelect?.(event)
              }}
            />
          )}
          <TaskTitle task={task} lineClamp={1} />
          {task.epic && <EpicBadge epic={task.epic} />}
        </Group>
      </Table.Td>
      <Table.Td w={120}>
        <Badge variant="dot" color={priority.color} tt="none">
          {priority.label}
        </Badge>
      </Table.Td>
      <Table.Td w={180}>
        {task.assignee ? (
          <Group gap="xs" wrap="nowrap">
            <Avatar name={task.assignee.username} color="initials" size={24} />
            <Text size="sm" truncate>
              {task.assignee.username}
            </Text>
          </Group>
        ) : (
          <Text size="sm" c="dimmed">
            Unassigned
          </Text>
        )}
      </Table.Td>
      <Table.Td w={130}>
        <Text size="sm" c={task.dueDate ? undefined : 'dimmed'}>
          {task.dueDate ? mediumDateFormat.format(new Date(task.dueDate)) : '—'}
        </Text>
      </Table.Td>
    </Table.Tr>
  )
}
