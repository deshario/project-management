import {
  Badge,
  Card,
  Collapse,
  Group,
  Table,
  Text,
  UnstyledButton,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { ChevronRight } from 'lucide-react'
import type { Sprint, Task } from '../api/types'
import { BacklogTaskRow } from './BacklogTaskRow'
import { SprintDetails } from './SprintDetails'

export function CompletedSprintSection({
  sprint,
  tasks,
  onOpenTask,
}: {
  sprint: Sprint
  tasks: Task[]
  onOpenTask: (task: Task) => void
}) {
  const [opened, { toggle }] = useDisclosure(false)

  return (
    <Card withBorder padding={0}>
      <UnstyledButton
        px="md"
        py="sm"
        w="100%"
        aria-expanded={opened}
        onClick={toggle}
      >
        <Group gap="xs">
          <ChevronRight
            size={16}
            style={{
              transform: opened ? 'rotate(90deg)' : undefined,
              transition: 'transform 150ms',
            }}
          />
          <Text fw={600}>{sprint.name}</Text>
          <SprintDetails sprint={sprint} />
          <Badge size="sm" variant="light" color="gray">
            {tasks.length}
          </Badge>
        </Group>
      </UnstyledButton>
      <Collapse expanded={opened}>
        {tasks.length === 0 ? (
          <Text c="dimmed" size="sm" px="md" pb="md">
            No finished tasks in this sprint.
          </Text>
        ) : (
          <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
            <Table.Tbody>
              {tasks.map((task) => (
                <BacklogTaskRow
                  key={task.id}
                  task={task}
                  readOnly
                  onClick={() => onOpenTask(task)}
                />
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Collapse>
    </Card>
  )
}
