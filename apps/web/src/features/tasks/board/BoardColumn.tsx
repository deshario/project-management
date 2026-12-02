import {
  Avatar,
  Badge,
  Box,
  Card,
  Group,
  Paper,
  Stack,
  Text,
} from '@mantine/core'
import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import type { Task, TaskList } from '../api/types'
import classes from './BoardColumn.module.css'
import { CompleteCheckbox } from './CompleteCheckbox'
import { PRIORITY_LABELS } from '../utils/taskLabels'
import { EpicBadge } from '../EpicBadge'
import { TaskTitle } from '../TaskTitle'
import { shortDateFormat } from '../utils/dateFormat'

interface BoardColumnProps {
  list: TaskList
  header: ReactNode
  tasks: Task[]
  onDropTask: (taskId: string, listId: string, dropIndex: number) => void
  onToggleComplete: (task: Task) => void
  onOpenTask: (task: Task) => void
}

export function BoardColumn({
  list,
  header,
  tasks,
  onDropTask,
  onToggleComplete,
  onOpenTask,
}: BoardColumnProps) {
  const [dropIndex, setDropIndex] = useState<number | null>(null)
  const cardsRef = useRef<HTMLDivElement>(null)
  const hasCards = tasks.length > 0 || dropIndex !== null

  function indexAt(clientY: number) {
    const cards = cardsRef.current?.querySelectorAll('[data-task-id]') ?? []
    const index = [...cards].findIndex((card) => {
      const { top, height } = card.getBoundingClientRect()

      return clientY < top + height / 2
    })

    return index === -1 ? tasks.length : index
  }

  function handleDragOver(event: DragEvent) {
    event.preventDefault()
    setDropIndex(indexAt(event.clientY))
  }

  function handleDragLeave(event: DragEvent) {
    const leftColumn =
      !(event.relatedTarget instanceof Node) ||
      !event.currentTarget.contains(event.relatedTarget)

    if (leftColumn) {
      setDropIndex(null)
    }
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault()
    const taskId = event.dataTransfer.getData('text/plain')
    const index = indexAt(event.clientY)
    setDropIndex(null)

    onDropTask(taskId, list.id, index)
  }

  return (
    <Paper
      withBorder
      p="sm"
      radius="md"
      w={280}
      style={{ flexShrink: 0 }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      data-list-id={list.id}
    >
      {header}
      <Stack ref={cardsRef} gap="xs" mt={hasCards ? 'sm' : 0}>
        {tasks.map((task, index) => (
          <div key={task.id}>
            {dropIndex === index && <DropMarker />}
            <TaskCard
              task={task}
              onToggleComplete={onToggleComplete}
              onOpen={onOpenTask}
            />
          </div>
        ))}
        {dropIndex === tasks.length && <DropMarker />}
      </Stack>
    </Paper>
  )
}

function DropMarker() {
  return (
    <Box
      h={3}
      mb={4}
      bg="var(--mantine-primary-color-filled)"
      style={{ borderRadius: 2 }}
      data-drop-marker
    />
  )
}

function TaskCard({
  task,
  onToggleComplete,
  onOpen,
}: {
  task: Task
  onToggleComplete: (task: Task) => void
  onOpen: (task: Task) => void
}) {
  const priority = PRIORITY_LABELS[task.priority]

  function handleDragStart(event: DragEvent) {
    event.dataTransfer.setData('text/plain', task.id)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <Card
      withBorder
      padding="sm"
      draggable
      onDragStart={handleDragStart}
      onClick={() => onOpen(task)}
      className={classes.card}
      data-task-id={task.id}
    >
      <Group gap="xs" wrap="nowrap" align="flex-start" mb="xs">
        <CompleteCheckbox task={task} onToggle={onToggleComplete} />
        <TaskTitle task={task} lineClamp={2} />
      </Group>
      <Group justify="space-between" wrap="nowrap">
        <Group gap={6} wrap="nowrap">
          <Badge variant="dot" color={priority.color} tt="none" size="sm">
            {priority.label}
          </Badge>
          {task.epic && <EpicBadge epic={task.epic} />}
          {task.dueDate && (
            <Text size="xs" c="dimmed">
              {shortDateFormat.format(new Date(task.dueDate))}
            </Text>
          )}
        </Group>
        {task.assignee && (
          <Avatar
            name={task.assignee.username}
            color="initials"
            size={24}
            title={task.assignee.username}
          />
        )}
      </Group>
    </Card>
  )
}
