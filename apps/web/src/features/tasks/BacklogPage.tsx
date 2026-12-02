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
import { useState, type ReactNode } from 'react'
import { useParams } from 'react-router'
import { errorMessage } from '@shared/api/errorMessage'
import type { Sprint, Task } from './api/types'
import { CompleteCheckbox } from './CompleteCheckbox'
import { CreateTaskModal } from './CreateTaskModal'
import { byRank } from './ranking'
import { PRIORITY_LABELS } from './taskLabels'
import { TaskDetailsDrawer } from './TaskDetailsDrawer'
import { TaskTitle } from './TaskTitle'
import { toggleCompleted } from './toggleCompleted'
import { useProjectLists } from './useProjectLists'
import { useProjectTeam } from './useProjectTeam'
import { useProjectSprints } from './useProjectSprints'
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
  const { sprints } = useProjectSprints(projectId)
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
      setError(errorMessage(err))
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
        sprints={sprints}
        onRetry={retry}
        onToggleComplete={completeTask}
        onOpenTask={(task) => setOpenTaskId(task.id)}
      />
      {openTask && (
        <TaskDetailsDrawer
          key={openTask.id}
          task={openTask}
          members={members}
          onClose={() => setOpenTaskId(null)}
          onSaved={(changes) => patchTask(openTask.id, changes)}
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
  sprints,
  onRetry,
  onToggleComplete,
  onOpenTask,
}: {
  state: TasksState
  sprints: Sprint[] | null
  onRetry: () => void
  onToggleComplete: (task: Task) => void
  onOpenTask: (task: Task) => void
}) {
  if (state.status === 'loading' || sprints === null) {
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

  const openSprints = sprints
    .filter(({ status }) => status !== 'completed')
    .sort(
      (a, b) => Number(b.status === 'active') - Number(a.status === 'active'),
    )
  const backlogTasks = state.tasks.filter(
    (task) => task.sprint === null && task.list === null,
  )

  return (
    <Stack>
      {openSprints.map((sprint) => (
        <TaskSection
          key={sprint.id}
          title={sprint.name}
          details={<SprintDetails sprint={sprint} />}
          tasks={state.tasks.filter((task) => task.sprint === sprint.id)}
          emptyText="No tasks in this sprint yet."
          onToggleComplete={onToggleComplete}
          onOpenTask={onOpenTask}
        />
      ))}
      <TaskSection
        title="Backlog"
        tasks={backlogTasks}
        emptyText="The backlog is empty."
        onToggleComplete={onToggleComplete}
        onOpenTask={onOpenTask}
      />
    </Stack>
  )
}

function SprintDetails({ sprint }: { sprint: Sprint }) {
  const dates = [sprint.startDate, sprint.endDate]
    .map((date) => (date ? dateFormat.format(new Date(date)) : '…'))
    .join(' – ')
  const hasDates = sprint.startDate !== null || sprint.endDate !== null

  return (
    <>
      {sprint.status === 'active' && (
        <Badge size="sm" variant="light" color="teal">
          Active
        </Badge>
      )}
      {hasDates && (
        <Text size="sm" c="dimmed">
          {dates}
        </Text>
      )}
    </>
  )
}

function TaskSection({
  title,
  details,
  tasks,
  emptyText,
  onToggleComplete,
  onOpenTask,
}: {
  title: string
  details?: ReactNode
  tasks: Task[]
  emptyText: string
  onToggleComplete: (task: Task) => void
  onOpenTask: (task: Task) => void
}) {
  return (
    <Card withBorder padding={0}>
      <Group gap="xs" px="md" py="sm">
        <Text fw={600}>{title}</Text>
        {details}
        <Badge size="sm" variant="light" color="gray">
          {tasks.length}
        </Badge>
      </Group>
      {tasks.length === 0 ? (
        <Text c="dimmed" size="sm" px="md" pb="md">
          {emptyText}
        </Text>
      ) : (
        <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
          <Table.Tbody>
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onOpen={onOpenTask}
              />
            ))}
          </Table.Tbody>
        </Table>
      )}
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
          {task.dueDate ? dateFormat.format(new Date(task.dueDate)) : '—'}
        </Text>
      </Table.Td>
    </Table.Tr>
  )
}
