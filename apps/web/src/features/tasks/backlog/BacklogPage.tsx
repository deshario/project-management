import { Alert, Button, Group, Stack, Text, Title } from '@mantine/core'
import { useDisclosure, useWindowEvent } from '@mantine/hooks'
import { Plus } from 'lucide-react'
import { useState, type MouseEvent } from 'react'
import { useParams } from 'react-router'
import { errorMessage } from '@shared/api/errorMessage'
import { ConfirmModal } from '@shared/components/ConfirmModal'
import { tasksApi } from '../api/tasksApi'
import type { Sprint, Task } from '../api/types'
import { CreateTaskModal } from '../CreateTaskModal'
import { byRank } from '../utils/ranking'
import { TaskDetailsDrawer } from '../TaskDetailsDrawer'
import { useProjectLists } from '../useProjectLists'
import { useProjectTasks } from '../useProjectTasks'
import { useProjectTeam } from '../useProjectTeam'
import { BacklogContent } from './BacklogContent'
import { SprintFormModal } from './SprintFormModal'
import { SprintMenu } from './SprintMenu'
import { useProjectSprints } from './useProjectSprints'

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
        onOpenTask={(task) => setOpenTaskId(task.id)}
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
