import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Center,
  Group,
  Loader,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'
import type { Task } from './api/types'
import { CompleteCheckbox } from './CompleteCheckbox'
import { CreateTaskModal } from './CreateTaskModal'
import { byRank } from './ranking'
import { PRIORITY_LABELS } from './taskLabels'
import { TaskDetailsModal } from './TaskDetailsModal'
import { TaskTitle } from './TaskTitle'
import { toggleCompleted } from './toggleCompleted'
import { useProjectLists } from './useProjectLists'
import { useProjectTeam } from './useProjectTeam'
import { useProjectTasks, type TasksState } from './useProjectTasks'

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export function BacklogPage() {
  const { projectId = '' } = useParams()

  return <Backlog key={projectId} projectId={projectId} />
}

function Backlog({ projectId }: { projectId: string }) {
  const { state, retry, reload, patchTask } = useProjectTasks(projectId)
  const { members } = useProjectTeam(projectId)
  const { lists } = useProjectLists(projectId)
  const firstListId = [...(lists ?? [])].sort(byRank)[0]?.id ?? null
  const [createOpened, createModal] = useDisclosure(false)
  const [error, setError] = useState<string | null>(null)
  const [openTaskId, setOpenTaskId] = useState<string | null>(null)
  const openTask =
    state.status === 'ready'
      ? state.tasks.find(({ id }) => id === openTaskId)
      : undefined

  async function completeTask(task: Task) {
    setError(null)
    try {
      await toggleCompleted(task, patchTask)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  function handleCreated() {
    createModal.close()
    reload()
  }

  return (
    <Stack>
      <title>Backlog · Project Management</title>
      <Group justify="space-between">
        <Title order={2}>Backlog</Title>
        <Button leftSection={<Plus size={16} />} onClick={createModal.open}>
          New task
        </Button>
      </Group>
      {error && (
        <Alert
          color="red"
          title="Couldn't update task"
          withCloseButton
          onClose={() => setError(null)}
        >
          {error}
        </Alert>
      )}
      <BacklogContent
        state={state}
        onRetry={retry}
        onToggleComplete={completeTask}
        onOpenTask={(task) => setOpenTaskId(task.id)}
      />
      {openTask && (
        <TaskDetailsModal
          key={openTask.id}
          task={openTask}
          members={members}
          onClose={() => setOpenTaskId(null)}
          onSaved={(changes) => {
            patchTask(openTask.id, changes)
            setOpenTaskId(null)
          }}
          onDeleted={() => {
            setOpenTaskId(null)
            reload()
          }}
          firstListId={firstListId}
          onMoved={() => {
            setOpenTaskId(null)
            reload()
          }}
        />
      )}
      <CreateTaskModal
        projectId={projectId}
        members={members}
        opened={createOpened}
        onClose={createModal.close}
        onCreated={handleCreated}
      />
    </Stack>
  )
}

function BacklogContent({
  state,
  onRetry,
  onToggleComplete,
  onOpenTask,
}: {
  state: TasksState
  onRetry: () => void
  onToggleComplete: (task: Task) => void
  onOpenTask: (task: Task) => void
}) {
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
          <Button size="xs" variant="light" color="red" onClick={onRetry}>
            Try again
          </Button>
        </Stack>
      </Alert>
    )
  }

  const backlogTasks = state.tasks.filter((task) => task.list === null)

  if (backlogTasks.length === 0) {
    return (
      <Text c="dimmed" py="xl" ta="center">
        The backlog is empty.
      </Text>
    )
  }

  return (
    <Card withBorder padding={0}>
      <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Title</Table.Th>
            <Table.Th w={120}>Priority</Table.Th>
            <Table.Th w={180}>Assignee</Table.Th>
            <Table.Th w={130}>Due date</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {backlogTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              onToggleComplete={onToggleComplete}
              onOpen={onOpenTask}
            />
          ))}
        </Table.Tbody>
      </Table>
    </Card>
  )
}

function TaskRow({
  task,
  onToggleComplete,
  onOpen,
}: {
  task: Task
  onToggleComplete: (task: Task) => void
  onOpen: (task: Task) => void
}) {
  const priority = PRIORITY_LABELS[task.priority]

  return (
    <Table.Tr
      onClick={() => onOpen(task)}
      style={{ cursor: 'pointer' }}
      data-task-id={task.id}
    >
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          <CompleteCheckbox task={task} onToggle={onToggleComplete} />
          <TaskTitle task={task} lineClamp={1} />
        </Group>
      </Table.Td>
      <Table.Td>
        <Badge variant="dot" color={priority.color} tt="none">
          {priority.label}
        </Badge>
      </Table.Td>
      <Table.Td>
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
      <Table.Td>
        <Text size="sm" c={task.dueDate ? undefined : 'dimmed'}>
          {task.dueDate ? dateFormat.format(new Date(task.dueDate)) : '—'}
        </Text>
      </Table.Td>
    </Table.Tr>
  )
}
