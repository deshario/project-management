import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Center,
  Group,
  Loader,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from '@mantine/core'
import { useState, type DragEvent } from 'react'
import { useParams } from 'react-router'
import { tasksApi } from './api/tasksApi'
import type { Task, TaskStatus } from './api/types'
import { PRIORITY_LABELS, STATUS_LABELS } from './taskLabels'
import { useProjectTasks } from './useProjectTasks'

const COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'in_review', 'done']

const dateFormat = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})

export function BoardPage() {
  const { projectId = '' } = useParams()

  return <Board key={projectId} projectId={projectId} />
}

function Board({ projectId }: { projectId: string }) {
  const { state, retry, setTaskStatus } = useProjectTasks(projectId)
  const [moveError, setMoveError] = useState<string | null>(null)

  async function moveTask(task: Task, status: TaskStatus) {
    if (task.status === status) {
      return
    }

    setMoveError(null)
    setTaskStatus(task.id, status)
    try {
      await tasksApi.updateStatus(task.id, status)
    } catch (err) {
      setTaskStatus(task.id, task.status)
      setMoveError(err instanceof Error ? err.message : String(err))
    }
  }

  if (state.status === 'loading') {
    return (
      <Center py="xl">
        <Loader aria-label="Loading tasks" />
      </Center>
    )
  }

  if (state.status === 'error') {
    return (
      <Alert color="red" title="Couldn't load tasks">
        <Stack gap="xs" align="flex-start">
          <Text size="sm">{state.message}</Text>
          <Button size="xs" variant="light" color="red" onClick={retry}>
            Try again
          </Button>
        </Stack>
      </Alert>
    )
  }

  return (
    <Stack>
      <title>Board · Project Management</title>
      <Title order={2}>Board</Title>
      {moveError && (
        <Alert
          color="red"
          title="Couldn't move task"
          withCloseButton
          onClose={() => setMoveError(null)}
        >
          {moveError}
        </Alert>
      )}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md">
        {COLUMNS.map((status) => (
          <BoardColumn
            key={status}
            status={status}
            tasks={state.tasks.filter((task) => task.status === status)}
            allTasks={state.tasks}
            onDropTask={moveTask}
          />
        ))}
      </SimpleGrid>
    </Stack>
  )
}

interface BoardColumnProps {
  status: TaskStatus
  tasks: Task[]
  allTasks: Task[]
  onDropTask: (task: Task, status: TaskStatus) => void
}

function BoardColumn({
  status,
  tasks,
  allTasks,
  onDropTask,
}: BoardColumnProps) {
  const [isOver, setIsOver] = useState(false)
  const { label, color } = STATUS_LABELS[status]

  function handleDragOver(event: DragEvent) {
    event.preventDefault()
    setIsOver(true)
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault()
    setIsOver(false)
    const taskId = event.dataTransfer.getData('text/plain')
    const task = allTasks.find((candidate) => candidate.id === taskId)

    if (task) {
      onDropTask(task, status)
    }
  }

  return (
    <Paper
      withBorder
      p="sm"
      radius="md"
      bg={isOver ? 'var(--mantine-color-default-hover)' : undefined}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
      data-status={status}
    >
      <Group justify="space-between" mb="sm">
        <Badge variant="light" color={color} tt="none">
          {label}
        </Badge>
        <Text size="xs" c="dimmed">
          {tasks.length}
        </Text>
      </Group>
      <Stack gap="xs" mih={80}>
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} />
        ))}
      </Stack>
    </Paper>
  )
}

function TaskCard({ task }: { task: Task }) {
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
      style={{ cursor: 'grab' }}
      data-task-id={task.id}
    >
      <Text size="sm" fw={500} lineClamp={2} mb="xs">
        {task.title}
      </Text>
      <Group justify="space-between" wrap="nowrap">
        <Group gap={6} wrap="nowrap">
          <Badge variant="dot" color={priority.color} tt="none" size="sm">
            {priority.label}
          </Badge>
          {task.dueDate && (
            <Text size="xs" c="dimmed">
              {dateFormat.format(new Date(task.dueDate))}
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
