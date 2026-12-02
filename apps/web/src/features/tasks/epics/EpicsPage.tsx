import {
  ActionIcon,
  Button,
  Card,
  Group,
  Menu,
  Stack,
  Table,
  Text,
} from '@mantine/core'
import { Ellipsis, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router'
import { useCurrentUser } from '@shared/auth/useCurrentUser'
import { ConfirmModal } from '@shared/components/ConfirmModal'
import { tasksApi } from '../api/tasksApi'
import type { ProjectEpic } from '../api/types'
import { useProjectEpics } from '../useProjectEpics'
import { useProjectTeam } from '../useProjectTeam'
import { EpicFormModal } from './EpicFormModal'
import { PageTitle } from '@shared/components/PageTitle'
import { pageIcons } from '@shared/pageIcons'

export function EpicsPage() {
  const { projectId = '' } = useParams()

  return <Epics key={projectId} projectId={projectId} />
}

function Epics({ projectId }: { projectId: string }) {
  const currentUser = useCurrentUser()
  const { ownerId } = useProjectTeam(projectId)
  const { epics, setEpics } = useProjectEpics(projectId)
  const [epicForm, setEpicForm] = useState<{ epic: ProjectEpic | null }>()
  const [epicToDelete, setEpicToDelete] = useState<ProjectEpic | null>(null)
  const isOwner = ownerId === currentUser.id

  function handleSaved(saved: ProjectEpic) {
    setEpics((current) =>
      epicForm?.epic
        ? current.map((epic) => (epic.id === saved.id ? saved : epic))
        : [...current, saved],
    )
    setEpicForm(undefined)
  }

  async function deleteEpic() {
    if (!epicToDelete) {
      return
    }

    await tasksApi.deleteEpic(projectId, epicToDelete.id)
    setEpics((current) => current.filter(({ id }) => id !== epicToDelete.id))
    setEpicToDelete(null)
  }

  return (
    <Stack>
      <title>Epics · Project Management</title>
      <Group justify="space-between">
        <PageTitle icon={pageIcons.epics}>Epics</PageTitle>
        {isOwner && (
          <Button
            leftSection={<Plus size={16} />}
            onClick={() => setEpicForm({ epic: null })}
          >
            New epic
          </Button>
        )}
      </Group>
      <Card withBorder padding={0}>
        {epics.length === 0 ? (
          <Text c="dimmed" size="sm" p="md">
            No epics yet.
          </Text>
        ) : (
          <Table highlightOnHover verticalSpacing="sm" horizontalSpacing="md">
            <Table.Tbody>
              {epics.map((epic) => (
                <Table.Tr key={epic.id}>
                  <Table.Td>
                    <Text size="sm">{epic.name}</Text>
                    {epic.description && (
                      <Text size="xs" c="dimmed" lineClamp={2}>
                        {epic.description}
                      </Text>
                    )}
                  </Table.Td>
                  {isOwner && (
                    <Table.Td w={60} ta="right">
                      <Menu position="bottom-end" withinPortal>
                        <Menu.Target>
                          <ActionIcon
                            variant="subtle"
                            color="gray"
                            aria-label={`${epic.name} options`}
                          >
                            <Ellipsis size={16} />
                          </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                          <Menu.Item
                            leftSection={<Pencil size={14} />}
                            onClick={() => setEpicForm({ epic })}
                          >
                            Edit epic
                          </Menu.Item>
                          <Menu.Item
                            color="red"
                            leftSection={<Trash2 size={14} />}
                            onClick={() => setEpicToDelete(epic)}
                          >
                            Delete epic
                          </Menu.Item>
                        </Menu.Dropdown>
                      </Menu>
                    </Table.Td>
                  )}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>
      {epicForm && (
        <EpicFormModal
          projectId={projectId}
          epic={epicForm.epic}
          onClose={() => setEpicForm(undefined)}
          onSaved={handleSaved}
        />
      )}
      <ConfirmModal
        opened={epicToDelete !== null}
        title="Delete epic"
        message={
          <>
            Delete <b>{epicToDelete?.name}</b>? Its tasks will have no epic.
          </>
        }
        confirmLabel="Delete epic"
        onConfirm={deleteEpic}
        onClose={() => setEpicToDelete(null)}
      />
    </Stack>
  )
}
