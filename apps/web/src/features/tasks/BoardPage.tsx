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
  ScrollArea,
  Stack,
  Text,
  Title,
} from '@mantine/core'
import { useState, type DragEvent } from 'react'
import { useParams } from 'react-router'
import { tasksApi } from './api/tasksApi'
import type { Task, TaskList } from './api/types'
import { PRIORITY_LABELS } from './taskLabels'
import { useProjectLists } from './useProjectLists'
import { useProjectTasks } from './useProjectTasks'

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
  const { state, retry, reload, setTaskList } = useProjectTasks(projectId)
  const lists = useProjectLists(projectId)
  const [moveError, setMoveError] = useState<string | null>(null)

  async function moveTask(task: Task, listId: string) {
    if (task.list === listId) {
      return
    }

    setMoveError(null)
    setTaskList(task.id, listId)
    try {
      await tasksApi.moveToList(task.id, listId)
      reload()
    } catch (err) {
      setTaskList(task.id, task.list)
      setMoveError(err instanceof Error ? err.message : String(err))
    }
  }

  if (state.status === 'loading' || lists === null) {
    return (
      <Center py="xl">
        <Loader aria-label="Loading board" />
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
      <ScrollArea type="auto" offsetScrollbars>
        <Group align="flex-start" wrap="nowrap" gap="md">
          {lists.map((list) => (
            <BoardColumn
              key={list.id}
              list={list}
              tasks={state.tasks.filter((task) => task.list === list.id)}
              allTasks={state.tasks}
              onDropTask={moveTask}
            />
          ))}
        </Group>
      </ScrollArea>
    </Stack>
  )
}

interface BoardColumnProps {
  list: TaskList
  tasks: Task[]
  allTasks: Task[]
  onDropTask: (task: Task, listId: string) => void
}

function BoardColumn({ list, tasks, allTasks, onDropTask }: BoardColumnProps) {
  const [isOver, setIsOver] = useState(false)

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
      onDropTask(task, list.id)
    }
  }

  return (
    <Paper
      withBorder
      p="sm"
      radius="md"
      w={280}
      style={{ flexShrink: 0 }}
      bg={isOver ? 'var(--mantine-color-default-hover)' : undefined}
      onDragOver={handleDragOver}
      onDragLeave={() => setIsOver(false)}
      onDrop={handleDrop}
      data-list-id={list.id}
    >
      <Group justify="space-between" mb="sm" wrap="nowrap">
        <Text size="sm" fw={600} truncate>
          {list.name}
        </Text>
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
