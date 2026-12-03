import {
  Alert,
  Button,
  Center,
  Group,
  Loader,
  ScrollArea,
  Select,
  Stack,
  Text,
  TextInput,
} from '@mantine/core'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { useCurrentUser } from '@shared/auth/useCurrentUser'
import { errorMessage } from '@shared/api/errorMessage'
import { ConfirmModal } from '@shared/components/ConfirmModal'
import { tasksApi } from '../api/tasksApi'
import type { Task, TaskList, TaskPriority } from '../api/types'
import { useProjectSprints } from '../backlog/useProjectSprints'
import { AddListColumn } from './AddListColumn'
import { BoardColumn } from './BoardColumn'
import { CreateTaskModal } from '../CreateTaskModal'
import { ListHeader } from './ListHeader'
import { TaskDetailsDrawer } from '../TaskDetailsDrawer'
import { PRIORITY_LABELS } from '../utils/taskLabels'
import { shortDateFormat } from '../utils/dateFormat'
import { byRank, rankBetween } from '../utils/ranking'
import { toggleCompleted } from '../utils/toggleCompleted'
import { useProjectLists } from '../useProjectLists'
import { useProjectTasks } from '../useProjectTasks'
import { useProjectTeam } from '../useProjectTeam'
import { PageTitle } from '@shared/components/PageTitle'
import { pageIcons } from '@shared/pageIcons'

const PRIORITY_FILTER_OPTIONS = Object.entries(PRIORITY_LABELS).map(
  ([value, { label }]) => ({ value, label }),
)

interface BoardError {
  title: string
  message: string
}

export function BoardPage() {
  const { projectId = '' } = useParams()

  return <Board key={projectId} projectId={projectId} />
}

function Board({ projectId }: { projectId: string }) {
  const currentUser = useCurrentUser()
  const { state, retry, reload, patchTask } = useProjectTasks(projectId)
  const { lists, setLists } = useProjectLists(projectId)
  const { ownerId, members } = useProjectTeam(projectId)
  const { sprints } = useProjectSprints(projectId)
  const activeSprint = sprints?.find(({ status }) => status === 'active')
  const [openTaskId, setOpenTaskId] = useState<string | null>(null)
  const [error, setError] = useState<BoardError | null>(null)
  const [listToDelete, setListToDelete] = useState<TaskList | null>(null)
  const [addToListId, setAddToListId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | null>(
    null,
  )
  const isOwner = ownerId === currentUser.id
  const sortedLists = [...(lists ?? [])].sort(byRank)

  const tasksIn = (listId: string) =>
    state.status === 'ready'
      ? state.tasks
          .filter(
            (task) => task.list === listId && task.sprint === activeSprint?.id,
          )
          .sort(byRank)
      : []

  const matchesFilters = (task: Task) =>
    task.title.toLowerCase().includes(search.trim().toLowerCase()) &&
    (priorityFilter === null || task.priority === priorityFilter)

  async function run(title: string, action: () => Promise<void>) {
    setError(null)
    try {
      await action()
    } catch (err) {
      setError({ title, message: errorMessage(err) })
    }
  }

  function replaceList(updated: TaskList) {
    setLists((current) =>
      (current ?? []).map((list) => (list.id === updated.id ? updated : list)),
    )
  }

  async function moveTask(taskId: string, listId: string, dropIndex: number) {
    const task =
      state.status === 'ready'
        ? state.tasks.find(({ id }) => id === taskId)
        : undefined

    if (!task) {
      return
    }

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

    patchTask(task.id, { list: listId, rank })
    await run("Couldn't move task", async () => {
      try {
        await tasksApi.update(task.id, { list: listId, rank })
      } catch (err) {
        patchTask(task.id, { list: task.list, rank: task.rank })
        throw err
      }
    })
  }

  function completeTask(task: Task) {
    return run("Couldn't update task", () => toggleCompleted(task, patchTask))
  }

  function addList(name: string) {
    return run("Couldn't add list", async () => {
      const { list } = await tasksApi.createList(projectId, name)
      setLists((current) => [...(current ?? []), list])
    })
  }

  function renameList(list: TaskList, name: string) {
    return run("Couldn't rename list", async () => {
      const { list: updated } = await tasksApi.updateList(projectId, list.id, {
        name,
      })
      replaceList(updated)
    })
  }

  function moveList(list: TaskList, direction: -1 | 1) {
    const index = sortedLists.findIndex(({ id }) => id === list.id)
    const rank =
      direction === -1
        ? rankBetween(sortedLists[index - 2], sortedLists[index - 1])
        : rankBetween(sortedLists[index + 1], sortedLists[index + 2])

    return run("Couldn't move list", async () => {
      const { list: updated } = await tasksApi.updateList(projectId, list.id, {
        rank,
      })
      replaceList(updated)
    })
  }

  async function deleteList() {
    if (!listToDelete) {
      return
    }

    await tasksApi.deleteList(projectId, listToDelete.id)
    setLists((current) =>
      (current ?? []).filter(({ id }) => id !== listToDelete.id),
    )
    setListToDelete(null)
    reload()
  }

  if (state.status === 'loading' || lists === null || sprints === null) {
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

  const deleteCount = state.tasks.filter(
    (task) => task.list === listToDelete?.id,
  ).length
  const sprintDates = [activeSprint?.startDate, activeSprint?.endDate]
    .filter((date): date is string => Boolean(date))
    .map((date) => shortDateFormat.format(new Date(date)))
    .join(' – ')
  const openTask = state.tasks.find(({ id }) => id === openTaskId)

  return (
    <Stack h="calc(100dvh - 56px - 2 * var(--mantine-spacing-md))">
      <title>Board · Project Management</title>
      <Group justify="space-between" gap="sm">
        <Group gap="sm" align="baseline">
          <PageTitle icon={pageIcons.board}>Board</PageTitle>
          {activeSprint && (
            <Text c="dimmed">
              {activeSprint.name}
              {sprintDates && ` · ${sprintDates}`}
            </Text>
          )}
        </Group>
        <Group gap="sm">
          <TextInput
            placeholder="Search tasks"
            aria-label="Search tasks"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
          <Select
            placeholder="All priorities"
            aria-label="Filter by priority"
            data={PRIORITY_FILTER_OPTIONS}
            value={priorityFilter}
            onChange={(value) =>
              setPriorityFilter(value as TaskPriority | null)
            }
            clearable
          />
        </Group>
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
      {activeSprint ? (
        <ScrollArea
          type="hover"
          scrollbarSize={6}
          style={{ flex: 1, minHeight: 0 }}
        >
          <Group align="flex-start" wrap="nowrap" gap="md">
            {sortedLists.map((list, index) => (
              <BoardColumn
                key={list.id}
                list={list}
                tasks={tasksIn(list.id).filter(matchesFilters)}
                onDropTask={moveTask}
                onToggleComplete={completeTask}
                onOpenTask={(task) => setOpenTaskId(task.id)}
                header={
                  <ListHeader
                    list={list}
                    taskCount={tasksIn(list.id).filter(matchesFilters).length}
                    canManage={isOwner}
                    canMoveLeft={index > 0}
                    canMoveRight={index < sortedLists.length - 1}
                    canDelete={sortedLists.length > 1}
                    onRename={(name) => renameList(list, name)}
                    onMove={(direction) => moveList(list, direction)}
                    onDelete={() => setListToDelete(list)}
                    onAddTask={() => setAddToListId(list.id)}
                  />
                }
              />
            ))}
            {isOwner && <AddListColumn onAdd={addList} />}
          </Group>
        </ScrollArea>
      ) : (
        <Stack align="center" gap="xs" py="xl">
          <Text fw={500}>No active sprint</Text>
          <Text size="sm" c="dimmed">
            Start a sprint from the backlog to see its tasks here.
          </Text>
          <Button
            component={Link}
            to={`/projects/${projectId}/backlog`}
            variant="default"
            size="xs"
          >
            Go to backlog
          </Button>
        </Stack>
      )}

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
        />
      )}

      <ConfirmModal
        opened={listToDelete !== null}
        title="Delete list"
        message={
          <>
            Delete <b>{listToDelete?.name}</b>
            {deleteCount > 0 &&
              ` and its ${deleteCount} ${deleteCount === 1 ? 'task' : 'tasks'}`}
            ? This can't be undone.
          </>
        }
        confirmLabel="Delete list"
        onConfirm={deleteList}
        onClose={() => setListToDelete(null)}
      />

      <CreateTaskModal
        projectId={projectId}
        listId={addToListId ?? undefined}
        sprintId={activeSprint?.id}
        members={members}
        opened={addToListId !== null}
        onClose={() => setAddToListId(null)}
        onCreated={() => {
          setAddToListId(null)
          reload()
        }}
      />
    </Stack>
  )
}
