import { Alert, Button, Group, Modal, Stack, Text } from '@mantine/core'
import { useState } from 'react'
import { projectsApi } from './api/projectsApi'

interface DeleteProjectModalProps {
  project: { id: string; name: string }
  opened: boolean
  onClose: () => void
  onDeleted: () => void
}

export function DeleteProjectModal({
  project,
  opened,
  onClose,
  onDeleted,
}: DeleteProjectModalProps) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleClose() {
    if (deleting) {
      return
    }
    setError(null)
    onClose()
  }

  async function handleDelete() {
    setDeleting(true)
    setError(null)
    try {
      await projectsApi.remove(project.id)
      onDeleted()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
      setDeleting(false)
    }
  }

  return (
    <Modal opened={opened} onClose={handleClose} title="Delete project">
      <Stack>
        {error && <Alert color="red">{error}</Alert>}
        <Text size="sm">
          Delete <b>{project.name}</b>? This can't be undone.
        </Text>
        <Group justify="flex-end">
          <Button variant="default" onClick={handleClose} disabled={deleting}>
            Cancel
          </Button>
          <Button color="red" onClick={handleDelete} loading={deleting}>
            Delete project
          </Button>
        </Group>
      </Stack>
    </Modal>
  )
}
