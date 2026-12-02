import {
  ActionIcon,
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Center,
  Checkbox,
  Group,
  Loader,
  Menu,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core'
import { useDisclosure, useWindowEvent } from '@mantine/hooks'
import { Ellipsis, Pencil, Plus, Trash2 } from 'lucide-react'
import {
  useState,
  type DragEvent,
  type MouseEvent,
  type ReactNode,
} from 'react'
import { useParams } from 'react-router'
import { errorMessage } from '@shared/api/errorMessage'
import { ConfirmModal } from '@shared/components/ConfirmModal'
import { tasksApi } from './api/tasksApi'
import type { Sprint, Task } from './api/types'
import { CreateTaskModal } from './CreateTaskModal'
import { byRank } from './ranking'
import { SprintFormModal } from './SprintFormModal'
import { PRIORITY_LABELS } from './taskLabels'
import { TaskDetailsDrawer } from './TaskDetailsDrawer'
import { TaskTitle } from './TaskTitle'
import { useProjectLists } from './useProjectLists'
import { useProjectTeam } from './useProjectTeam'
import { useProjectSprints } from './useProjectSprints'
import { useProjectTasks, type TasksState } from './useProjectTasks'

function doneLast(a: Task, b: Task) {
  return Number(a.completedAt !== null) - Number(b.completedAt !== null)
}

const dateFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export function BacklogPage({ currentUserId }: { currentUserId: string }) {
  const { projectId = '' } = useParams()

  return (
    <Backlog
      key={projectId}
      projectId={projectId}
      currentUserId={currentUserId}
    />
  )
}

function Backlog({
  projectId,
  currentUserId,
}: {
  projectId: string
  currentUserId: string
}) {
  const { state, retry, reload, patchTask } = useProjectTasks(projectId)
  const { ownerId, members } = useProjectTeam(projectId)
  const { lists } = useProjectLists(projectId)
  const { sprints, setSprints } = useProjectSprints(projectId)
  const isOwner = ownerId === currentUserId
  const firstListId = [...(lists ?? [])].sort(byRank)[0]?.id ?? null
  const [createOpened, createModal] = useDisclosure(false)
  const [error, setError] = useState<{
    title: string
    message: string
  } | null>(null)
  const [openTaskId, setOpenTaskId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [anchorId, setAnchorId] = useState<string | null>(null)
  const [sprintForm, setSprintForm] = useState<{
    sprint: Sprint | null
    startTaskCount?: number
  }>()
  const [sprintToDelete, setSprintToDelete] = useState<Sprint | null>(null)
  const [sprintToComplete, setSprintToComplete] = useState<Sprint | null>(null)
  const tasksIn = (sprint: Sprint) =>
    state.status === 'ready'
      ? state.tasks.filter((task) => task.sprint === sprint.id)
      : []
  const hasActiveSprint = (sprints ?? []).some(
    ({ status }) => status === 'active',
  )
  const openTask =
    state.status === 'ready'
      ? state.tasks.find(({ id }) => id === openTaskId)
      : undefined

  function handleCreated() {
    createModal.close()
    reload()
  }

  useWindowEvent('keydown', (event) => {
    if (event.key === 'Escape') {
      setSelectedIds([])
    }
  })

  function selectTask(task: Task, event: MouseEvent, sectionTasks: Task[]) {
    const anchorIndex = sectionTasks.findIndex(({ id }) => id === anchorId)

    if (event.shiftKey && anchorIndex !== -1) {
      const taskIndex = sectionTasks.indexOf(task)
      const range = sectionTasks
        .slice(
          Math.min(anchorIndex, taskIndex),
          Math.max(anchorIndex, taskIndex) + 1,
        )
        .map(({ id }) => id)
      setSelectedIds((current) => [...new Set([...current, ...range])])

      return
    }

    setSelectedIds((current) =>
      current.includes(task.id)
        ? current.filter((id) => id !== task.id)
        : [...current, task.id],
    )
    setAnchorId(task.id)
  }

  function handleRowClick(task: Task, event: MouseEvent, sectionTasks: Task[]) {
    if (event.metaKey || event.ctrlKey || event.shiftKey) {
      selectTask(task, event, sectionTasks)

      return
    }

    setSelectedIds([])
    setOpenTaskId(task.id)
  }

  async function moveToSprint(draggedId: string, sprint: Sprint | null) {
    const taskIds = selectedIds.includes(draggedId) ? selectedIds : [draggedId]
    const sprintId = sprint?.id ?? null
    const tasks = state.status === 'ready' ? state.tasks : []
    const tasksToMove = tasks.filter(
      (task) => taskIds.includes(task.id) && task.sprint !== sprintId,
    )
    setSelectedIds([])
    setError(null)
    try {
      await Promise.all(
        tasksToMove.map(async (task) => {
          const list =
            sprint?.status === 'active' ? (task.list ?? firstListId) : null
          const { task: saved } = await tasksApi.update(task.id, {
            sprint: sprintId,
            list,
          })
          patchTask(task.id, saved)
        }),
      )
    } catch (err) {
      setError({ title: "Couldn't move tasks", message: errorMessage(err) })
    }
  }

  function replaceSprint(updated: Sprint) {
    setSprints((current) =>
      (current ?? []).map((sprint) =>
        sprint.id === updated.id ? updated : sprint,
      ),
    )
  }

  function handleSprintSaved(saved: Sprint) {
    const isNew = sprintForm?.sprint === null
    const isStarting = sprintForm?.startTaskCount !== undefined
    setSprintForm(undefined)

    if (isNew) {
      setSprints((current) => [...(current ?? []), saved])
    } else {
      replaceSprint(saved)
    }

    if (isStarting) {
      reload()
    }
  }

  async function completeSprint() {
    if (!sprintToComplete) {
      return
    }

    const { sprint: completed } = await tasksApi.completeSprint(
      projectId,
      sprintToComplete.id,
    )
    replaceSprint(completed)
    setSprintToComplete(null)
    reload()
  }

  async function deleteSprint() {
    if (!sprintToDelete) {
      return
    }

    await tasksApi.deleteSprint(projectId, sprintToDelete.id)
    setSprints((current) =>
      (current ?? []).filter(({ id }) => id !== sprintToDelete.id),
    )
    setSprintToDelete(null)
    reload()
  }

  return (
    <Stack>
      <title>Backlog · Project Management</title>
      <Group justify="space-between">
        <Group gap="sm">
          <Title order={2}>Backlog</Title>
          {selectedIds.length > 0 && (
            <Group gap={4}>
              <Text size="sm" c="dimmed">
                {selectedIds.length} selected
              </Text>
              <Button
                size="compact-sm"
                variant="subtle"
                onClick={() => setSelectedIds([])}
              >
                Clear
              </Button>
            </Group>
          )}
        </Group>
        <Button leftSection={<Plus size={16} />} onClick={createModal.open}>
          New task
        </Button>
      </Group>
      {error && (
        <Alert
          color="red"
          title={error.title}
          withCloseButton
          onClose={() => setError(null)}
        >
          {error.message}
        </Alert>
      )}
      <BacklogContent
        state={state}
        sprints={sprints}
        sprintActions={(sprint) =>
          isOwner && (
            <Group gap="xs" wrap="nowrap">
              {sprint.status === 'planning' ? (
                <Button
                  size="xs"
                  variant="default"
                  disabled={hasActiveSprint}
                  onClick={() =>
                    setSprintForm({
                      sprint,
                      startTaskCount: tasksIn(sprint).length,
                    })
                  }
                >
                  Start sprint
                </Button>
              ) : (
                <Button
                  size="xs"
                  variant="default"
                  onClick={() => setSprintToComplete(sprint)}
                >
                  Complete sprint
                </Button>
              )}
              <SprintMenu
                sprint={sprint}
                onEdit={() => setSprintForm({ sprint })}
                onDelete={() => setSprintToDelete(sprint)}
              />
            </Group>
          )
        }
        backlogActions={
          isOwner && (
            <Button
              size="xs"
              variant="default"
              leftSection={<Plus size={14} />}
              onClick={() => setSprintForm({ sprint: null })}
            >
              Create sprint
            </Button>
          )
        }
        onRetry={retry}
        onSelectTask={selectTask}
        selectedIds={selectedIds}
        onRowClick={handleRowClick}
        onDropTask={moveToSprint}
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
      {sprintForm && (
        <SprintFormModal
          projectId={projectId}
          sprint={sprintForm.sprint}
          startTaskCount={sprintForm.startTaskCount}
          onClose={() => setSprintForm(undefined)}
          onSaved={handleSprintSaved}
        />
      )}
      <ConfirmModal
        opened={sprintToDelete !== null}
        title="Delete sprint"
        message={
          <>
            Delete <b>{sprintToDelete?.name}</b>? Its tasks go back to the
            backlog.
          </>
        }
        confirmLabel="Delete sprint"
        onConfirm={deleteSprint}
        onClose={() => setSprintToDelete(null)}
      />
      <ConfirmModal
        opened={sprintToComplete !== null}
        title="Complete sprint"
        message={
          <>
            Complete <b>{sprintToComplete?.name}</b>? Finished tasks stay in the
            sprint, and unfinished tasks go back to the backlog.
          </>
        }
        confirmLabel="Complete sprint"
        onConfirm={completeSprint}
        onClose={() => setSprintToComplete(null)}
      />
    </Stack>
  )
}

function SprintMenu({
  sprint,
  onEdit,
  onDelete,
}: {
  sprint: Sprint
  onEdit: () => void
  onDelete: () => void
}) {
  return (
    <Menu position="bottom-end" withinPortal>
      <Menu.Target>
        <ActionIcon
          variant="subtle"
          color="gray"
          aria-label={`${sprint.name} options`}
        >
          <Ellipsis size={16} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Item leftSection={<Pencil size={14} />} onClick={onEdit}>
          Edit sprint
        </Menu.Item>
        <Menu.Item
          color="red"
          leftSection={<Trash2 size={14} />}
          disabled={sprint.status !== 'planning'}
          onClick={onDelete}
        >
          Delete sprint
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  )
}

function BacklogContent({
  state,
  sprints,
  sprintActions,
  backlogActions,
  onRetry,
  onSelectTask,
  selectedIds,
  onRowClick,
  onDropTask,
}: {
  state: TasksState
  sprints: Sprint[] | null
  sprintActions: (sprint: Sprint) => ReactNode
  backlogActions: ReactNode
  onRetry: () => void
  onSelectTask: (task: Task, event: MouseEvent, sectionTasks: Task[]) => void
  selectedIds: string[]
  onRowClick: (task: Task, event: MouseEvent, sectionTasks: Task[]) => void
  onDropTask: (taskId: string, sprint: Sprint | null) => void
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
  const backlogTasks = state.tasks
    .filter((task) => task.sprint === null && task.list === null)
    .sort(doneLast)

  return (
    <Stack>
      {openSprints.map((sprint) => (
        <TaskSection
          key={sprint.id}
          title={sprint.name}
          details={<SprintDetails sprint={sprint} />}
          actions={sprintActions(sprint)}
          tasks={state.tasks
            .filter((task) => task.sprint === sprint.id)
            .sort(doneLast)}
          emptyText="No tasks in this sprint yet."
          onSelectTask={onSelectTask}
          selectedIds={selectedIds}
          onRowClick={onRowClick}
          onDropTask={(taskId) => onDropTask(taskId, sprint)}
        />
      ))}
      <TaskSection
        title="Backlog"
        actions={backlogActions}
        tasks={backlogTasks}
        emptyText="The backlog is empty."
        onSelectTask={onSelectTask}
        selectedIds={selectedIds}
        onRowClick={onRowClick}
        onDropTask={(taskId) => onDropTask(taskId, null)}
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
              <TaskRow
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

function TaskRow({
  task,
  isSelected,
  onSelect,
  onClick,
}: {
  task: Task
  isSelected: boolean
  onSelect: (event: MouseEvent) => void
  onClick: (event: MouseEvent) => void
}) {
  const priority = PRIORITY_LABELS[task.priority]

  function handleDragStart(event: DragEvent) {
    event.dataTransfer.setData('text/plain', task.id)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <Table.Tr
      draggable
      onDragStart={handleDragStart}
      onClick={onClick}
      style={{ cursor: 'grab', userSelect: 'none' }}
      bg={isSelected ? 'var(--mantine-primary-color-light)' : undefined}
      aria-selected={isSelected}
      data-task-id={task.id}
    >
      <Table.Td>
        <Group gap="xs" wrap="nowrap">
          <Checkbox
            size="xs"
            checked={isSelected}
            readOnly
            aria-label={`Select ${task.title}`}
            onClick={(event) => {
              event.stopPropagation()
              onSelect(event)
            }}
          />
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
