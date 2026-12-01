import {
  Alert,
  Avatar,
  Badge,
  Box,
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
import { useRef, useState, type DragEvent } from 'react'
import { useParams } from 'react-router'
import { tasksApi } from './api/tasksApi'
import type { Task, TaskList } from './api/types'
import { byRank, rankBetween } from './ranking'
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
  const { state, retry, setTaskPlacement } = useProjectTasks(projectId)
  const lists = useProjectLists(projectId)
  const [moveError, setMoveError] = useState<string | null>(null)

  const tasksIn = (listId: string) =>
    state.status === 'ready'
      ? state.tasks.filter((task) => task.list === listId).sort(byRank)
      : []

  async function moveTask(task: Task, listId: string, dropIndex: number) {
    const shownTasks = tasksIn(listId)
    const currentIndex = shownTasks.findIndex(({ id }) => id === task.id)
    const isSameList = currentIndex !== -1
    const targetIndex =
      isSameList && currentIndex < dropIndex ? dropIndex - 1 : dropIndex

    if (isSameList && targetIndex === currentIndex) {
      return
    }

    const otherTasks = shownTasks.filter(({ id }) => id !== task.id)
    const rank = rankBetween(
      otherTasks[targetIndex - 1],
      otherTasks[targetIndex],
    )

    setMoveError(null)
    setTaskPlacement(task.id, listId, rank)
    try {
      await tasksApi.move(task.id, { list: listId, rank })
    } catch (err) {
      setTaskPlacement(task.id, task.list, task.rank)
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
              tasks={tasksIn(list.id)}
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
  onDropTask: (task: Task, listId: string, dropIndex: number) => void
}

function BoardColumn({ list, tasks, allTasks, onDropTask }: BoardColumnProps) {
  const [dropIndex, setDropIndex] = useState<number | null>(null)
  const cardsRef = useRef<HTMLDivElement>(null)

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
    const task = allTasks.find((candidate) => candidate.id === taskId)
    const index = indexAt(event.clientY)
    setDropIndex(null)

    if (task) {
      onDropTask(task, list.id, index)
    }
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
      <Group justify="space-between" mb="sm" wrap="nowrap">
        <Text size="sm" fw={600} truncate>
          {list.name}
        </Text>
        <Text size="xs" c="dimmed">
          {tasks.length}
        </Text>
      </Group>
      <Stack ref={cardsRef} gap="xs" mih={80}>
        {tasks.map((task, index) => (
          <div key={task.id}>
            {dropIndex === index && <DropMarker />}
            <TaskCard task={task} />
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
