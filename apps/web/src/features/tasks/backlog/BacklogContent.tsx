import { Alert, Button, Center, Loader, Stack, Text } from '@mantine/core'
import type { MouseEvent, ReactNode } from 'react'
import type { Sprint, Task } from '../api/types'
import type { TasksState } from '../useProjectTasks'
import { CompletedSprintSection } from './CompletedSprintSection'
import { SprintDetails } from './SprintDetails'
import { TaskSection } from './TaskSection'

function doneLast(a: Task, b: Task) {
  return Number(a.completedAt !== null) - Number(b.completedAt !== null)
}

export function BacklogContent({
  state,
  sprints,
  sprintActions,
  backlogActions,
  onRetry,
  onSelectTask,
  selectedIds,
  onRowClick,
  onOpenTask,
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
  onOpenTask: (task: Task) => void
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
  const completedSprints = sprints
    .filter(({ status }) => status === 'completed')
    .reverse()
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
      {completedSprints.length > 0 && (
        <Text size="sm" fw={600} c="dimmed" mt="md">
          Completed sprints
        </Text>
      )}
      {completedSprints.map((sprint) => (
        <CompletedSprintSection
          key={sprint.id}
          sprint={sprint}
          tasks={state.tasks.filter((task) => task.sprint === sprint.id)}
          onOpenTask={onOpenTask}
        />
      ))}
    </Stack>
  )
}
