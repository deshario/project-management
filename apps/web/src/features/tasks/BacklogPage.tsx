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
import { useParams } from 'react-router'
import type { Task } from './api/types'
import { CreateTaskModal } from './CreateTaskModal'
import { PRIORITY_LABELS, STATUS_LABELS } from './taskLabels'
import { useProjectMembers } from './useProjectMembers'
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
  const { state, retry, reload } = useProjectTasks(projectId)
  const members = useProjectMembers(projectId)
  const [createOpened, createModal] = useDisclosure(false)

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
      <BacklogContent state={state} onRetry={retry} />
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
}: {
  state: TasksState
  onRetry: () => void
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

  if (state.tasks.length === 0) {
    return (
      <Text c="dimmed" py="xl" ta="center">
        No tasks yet.
      </Text>
    )
  }

  return (
    <Card withBorder padding={0}>
      <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Title</Table.Th>
            <Table.Th w={140}>Status</Table.Th>
            <Table.Th w={120}>Priority</Table.Th>
            <Table.Th w={180}>Assignee</Table.Th>
            <Table.Th w={130}>Due date</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {state.tasks.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </Table.Tbody>
      </Table>
    </Card>
  )
}

function TaskRow({ task }: { task: Task }) {
  const status = STATUS_LABELS[task.status]
  const priority = PRIORITY_LABELS[task.priority]

  return (
    <Table.Tr>
      <Table.Td>
        <Text size="sm" fw={500} lineClamp={1}>
          {task.title}
        </Text>
      </Table.Td>
      <Table.Td>
        <Badge variant="light" color={status.color} tt="none">
          {status.label}
        </Badge>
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
